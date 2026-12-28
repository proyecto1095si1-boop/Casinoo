import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import type {
  AuthResponse,
  CatalogGame,
  CreditBalance,
  HistoryResponse,
  PublicUser,
  SettledRound
} from './src/types';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3001/api';
const TOKEN_KEY = 'premium_session';

type Screen = 'auth' | 'lobby' | 'game' | 'profile';

async function apiRequest<T>(path: string, init: { method?: string; body?: unknown } = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, {
    method: init.method ?? 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body)
  });
  const data = await response.json() as { message?: string } | T;
  if (!response.ok) {
    throw new Error((data as { message?: string }).message ?? `Error ${response.status}`);
  }
  return data as T;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('auth');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [games, setGames] = useState<CatalogGame[]>([]);
  const [selectedGame, setSelectedGame] = useState<CatalogGame | null>(null);
  const [balance, setBalance] = useState<CreditBalance | null>(null);
  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [result, setResult] = useState<SettledRound | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [betAmount, setBetAmount] = useState('100');
  const [prediction, setPrediction] = useState('1');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      try {
        const [catalog, savedToken] = await Promise.all([
          apiRequest<CatalogGame[]>('/catalog'),
          SecureStore.getItemAsync(TOKEN_KEY)
        ]);
        if (!active) return;
        setGames(catalog);
        if (savedToken) {
          const me = await apiRequest<PublicUser>('/auth/me', {}, savedToken);
          const nextBalance = await apiRequest<CreditBalance>('/credits/balance', {}, savedToken);
          if (!active) return;
          setToken(savedToken);
          setUser(me);
          setBalance(nextBalance);
          setScreen('lobby');
        }
      } catch (reason: unknown) {
        if (active) setError(reason instanceof Error ? reason.message : 'No se pudo iniciar la aplicación');
      } finally {
        if (active) setLoading(false);
      }
    };
    void initialize();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (screen !== 'profile' || !token) return;
    let active = true;
    apiRequest<HistoryResponse>('/credits/history', {}, token)
      .then((value) => {
        if (active) setHistory(value);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'No se pudo cargar el historial');
      });
    return () => {
      active = false;
    };
  }, [screen, token]);

  const applyAuth = async (auth: AuthResponse) => {
    await SecureStore.setItemAsync(TOKEN_KEY, auth.token);
    const nextBalance = await apiRequest<CreditBalance>('/credits/balance', {}, auth.token);
    setToken(auth.token);
    setUser(auth.user);
    setBalance(nextBalance);
    setScreen('lobby');
  };

  const authenticate = async (register: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const auth = await apiRequest<AuthResponse>(register ? '/auth/register' : '/auth/login', {
        method: 'POST',
        body: { email, password }
      });
      await applyAuth(auth);
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : 'No se pudo autenticar');
    } finally {
      setBusy(false);
    }
  };

  const play = async () => {
    if (!selectedGame || !token) return;
    setBusy(true);
    setError(null);
    try {
      const settled = await apiRequest<SettledRound>(`/games/${selectedGame.id}/play`, {
        method: 'POST',
        body: {
          betAmount: Number(betAmount),
          idempotencyKey: Crypto.randomUUID(),
          input: selectedGame.id === 'midnight-dice' ? { prediction: Number(prediction) } : undefined
        }
      }, token);
      setResult(settled);
      setBalance(settled.balance);
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : 'No se pudo jugar');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setBalance(null);
    setHistory(null);
    setResult(null);
    setSelectedGame(null);
    setScreen('auth');
  };

  if (loading) {
    return <SafeAreaView style={styles.center}><ActivityIndicator color="#d4af37" size="large" /><Text style={styles.muted}>Cargando PREMIUM CASINO</Text></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        {screen !== 'auth' ? (
          <View style={styles.header}>
            <Text style={styles.brand}>PREMIUM <Text style={styles.gold}>CASINO</Text></Text>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={() => setScreen('lobby')}><Text style={styles.link}>Lobby</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setScreen('profile')}><Text style={styles.link}>Perfil</Text></TouchableOpacity>
              <TouchableOpacity onPress={logout}><Text style={styles.link}>Salir</Text></TouchableOpacity>
            </View>
          </View>
        ) : null}
        {error ? <Text style={styles.error} role="alert">{error}</Text> : null}

        {screen === 'auth' ? (
          <View style={styles.card}>
            <Text style={styles.title}>PREMIUM CASINO</Text>
            <Text style={styles.subtitle}>Entretenimiento con créditos virtuales sin valor monetario.</Text>
            <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#aaa7b2" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
            <TextInput style={styles.input} placeholder="Contraseña" placeholderTextColor="#aaa7b2" secureTextEntry value={password} onChangeText={setPassword} />
            <TouchableOpacity style={styles.primaryButton} onPress={() => authenticate(false)} disabled={busy}>
              {busy ? <ActivityIndicator color="#17130a" /> : <Text style={styles.primaryButtonText}>Entrar</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton} onPress={() => authenticate(true)} disabled={busy}>
              <Text style={styles.secondaryButtonText}>Crear cuenta con 1.000 créditos</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {screen === 'lobby' ? (
          <View>
            <Text style={styles.title}>Lobby</Text>
            <Text style={styles.balance}>◆ {balance?.balance ?? 0} créditos virtuales</Text>
            {games.map((game) => (
              <TouchableOpacity key={game.id} style={styles.card} onPress={() => { setSelectedGame(game); setResult(null); setScreen('game'); }}>
                <Text style={styles.gameName}>{game.name}</Text>
                <Text style={styles.muted}>{game.description}</Text>
                <Text style={styles.gold}>{game.providerName}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {screen === 'game' && selectedGame ? (
          <View style={styles.card}>
            <Text style={styles.title}>{selectedGame.name}</Text>
            <Text style={styles.muted}>{selectedGame.description}</Text>
            {selectedGame.id === 'midnight-dice' ? (
              <TextInput style={styles.input} placeholder="Dado del 1 al 6" placeholderTextColor="#aaa7b2" keyboardType="number-pad" value={prediction} onChangeText={setPrediction} />
            ) : null}
            <TextInput style={styles.input} placeholder="Apuesta virtual" placeholderTextColor="#aaa7b2" keyboardType="number-pad" value={betAmount} onChangeText={setBetAmount} />
            <TouchableOpacity style={styles.primaryButton} onPress={play} disabled={busy}>
              {busy ? <ActivityIndicator color="#17130a" /> : <Text style={styles.primaryButtonText}>Jugar</Text>}
            </TouchableOpacity>
            {result ? (
              <View style={styles.result}>
                <Text style={styles.gold}>{result.round.payout > 0 ? `Premio: +${result.round.payout}` : 'Sin premio virtual'}</Text>
                <Text style={styles.muted}>Balance: ◆ {result.balance.balance}</Text>
                <Text style={styles.muted}>{JSON.stringify(result.round.result)}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {screen === 'profile' ? (
          <View>
            <Text style={styles.title}>{user?.email}</Text>
            <Text style={styles.balance}>◆ {balance?.balance ?? 0} créditos virtuales</Text>
            <Text style={styles.subtitle}>Sin valor monetario. No hay compras, transferencias ni retiros.</Text>
            {history?.entries.map((entry) => (
              <View key={entry.id} style={styles.historyRow}>
                <Text style={styles.muted}>{entry.type}</Text>
                <Text style={entry.amount >= 0 ? styles.positive : styles.negative}>{entry.amount >= 0 ? '+' : ''}{entry.amount}</Text>
                <Text style={styles.muted}>{entry.balanceAfter}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0c0c0f'
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#0c0c0f'
  },
  container: {
    padding: 20,
    gap: 16
  },
  header: {
    gap: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2b2518'
  },
  brand: {
    color: '#faf9f6',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2
  },
  headerActions: {
    flexDirection: 'row',
    gap: 20
  },
  card: {
    gap: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#3b3220',
    borderRadius: 20,
    backgroundColor: '#15151b'
  },
  title: {
    color: '#faf9f6',
    fontSize: 30,
    fontWeight: '800'
  },
  subtitle: {
    color: '#aaa7b2',
    fontSize: 15,
    lineHeight: 22
  },
  muted: {
    color: '#aaa7b2'
  },
  gold: {
    color: '#f4d77d'
  },
  balance: {
    color: '#f4d77d',
    fontSize: 24,
    fontWeight: '800'
  },
  input: {
    padding: 14,
    borderWidth: 1,
    borderColor: '#3b3220',
    borderRadius: 12,
    color: '#faf9f6',
    backgroundColor: '#0c0c0f'
  },
  primaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#d4af37'
  },
  primaryButtonText: {
    color: '#17130a',
    fontWeight: '800'
  },
  secondaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d4af37',
    borderRadius: 999
  },
  secondaryButtonText: {
    color: '#f4d77d',
    fontWeight: '700'
  },
  link: {
    color: '#f4d77d'
  },
  error: {
    color: '#ff8a8a'
  },
  positive: {
    color: '#8ce0b1'
  },
  negative: {
    color: '#ff8a8a'
  },
  gameName: {
    color: '#faf9f6',
    fontSize: 22,
    fontWeight: '700'
  },
  result: {
    gap: 8,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#211d14'
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#24242c'
  }
});
