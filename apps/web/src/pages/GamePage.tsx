import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiClientError } from '@premium/api-client';
import { Badge, Button, Card, Spinner, TextInput } from '@premium/design-system';
import { createIdempotencyKey, formatCredits, getErrorMessage } from '@premium/player-experience';
import type { CatalogGame, ProviderLaunch, SettledRound } from '@premium/shared-types';
import { api } from '../api';
import { useAuth } from '../auth';

export function GamePage() {
  const { gameId = '' } = useParams();
  const { user, refreshBalance } = useAuth();
  const navigate = useNavigate();
  const [game, setGame] = useState<CatalogGame | null>(null);
  const [launch, setLaunch] = useState<ProviderLaunch | null>(null);
  const [betAmount, setBetAmount] = useState(100);
  const [prediction, setPrediction] = useState(1);
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey);
  const [result, setResult] = useState<SettledRound | null>(null);
  const [loading, setLoading] = useState(true);
  const [launchLoading, setLaunchLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userId = user?.id;

  useEffect(() => {
    let active = true;
    api.catalog()
      .then((games) => {
        if (!active) return;
        const selected = games.find((item) => item.id === gameId);
        if (!selected) {
          setError('Juego no encontrado');
        } else {
          setGame(selected);
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(getErrorMessage(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [gameId]);

  useEffect(() => {
    if (!game || !userId) {
      setLaunch(null);
      return;
    }
    let active = true;
    setLaunchLoading(true);
    setError(null);
    api.launch(game.id)
      .then((session) => {
        if (active) setLaunch(session);
      })
      .catch((reason: unknown) => {
        if (active) setError(getErrorMessage(reason));
      })
      .finally(() => {
        if (active) setLaunchLoading(false);
      });
    return () => {
      active = false;
    };
  }, [game, userId]);

  const play = async () => {
    if (!game) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    setPlaying(true);
    setError(null);
    try {
      const input = game.id === 'midnight-dice' ? { prediction } : undefined;
      const settled = await api.play(game.id, betAmount, idempotencyKey, input);
      setResult(settled);
      setIdempotencyKey(createIdempotencyKey());
      await refreshBalance();
    } catch (reason: unknown) {
      setError(getErrorMessage(reason));
      if (!(reason instanceof TypeError) && !(reason instanceof ApiClientError && reason.status >= 500)) {
        setIdempotencyKey(createIdempotencyKey());
      }
    } finally {
      setPlaying(false);
    }
  };

  if (loading) {
    return <div className="pc-state"><Spinner label="Cargando juego" /><p>Cargando juego...</p></div>;
  }
  if (!game) {
    return <Card className="pc-state pc-error"><h1>Juego no disponible</h1><p>{error ?? 'Juego no encontrado'}</p><Link to="/lobby"><Button variant="secondary">Volver al lobby</Button></Link></Card>;
  }

  return (
    <div className="pc-page pc-game-page">
      <Link to="/lobby" className="pc-back">← Volver al lobby</Link>
      <div className="pc-game-layout">
        <div className="pc-game-visual">
          <img src={game.imageUrl} alt={`Arte de ${game.name}`} />
          <Badge>{game.providerName}</Badge>
        </div>
        <Card className="pc-game-panel">
          <span className="pc-eyebrow">Juego de demostración</span>
          <h1>{game.name}</h1>
          <p>{game.description}</p>
          {launchLoading ? <div className="pc-launch-status"><Spinner label="Iniciando sesión" /><span>Iniciando sesión simulada...</span></div> : null}
          {launch ? (
            <div className="pc-launch-status">
              <Badge tone="success">Sesión simulada activa</Badge>
              <span>Expira: {new Date(launch.expiresAt).toLocaleTimeString('es-ES')}</span>
            </div>
          ) : null}
          {game.id === 'midnight-dice' ? (
            <TextInput
              label="Elige un dado del 1 al 6"
              type="number"
              min={1}
              max={6}
              value={prediction}
              onChange={(event) => setPrediction(Number(event.target.value))}
            />
          ) : null}
          <TextInput
            label="Apuesta en créditos virtuales"
            type="number"
            min={game.minBet}
            max={game.maxBet}
            step={10}
            value={betAmount}
            onChange={(event) => setBetAmount(Number(event.target.value))}
          />
          <Button onClick={play} disabled={playing || !user || launchLoading}>
            {playing ? <Spinner label="Jugando" /> : user ? 'Jugar' : 'Inicia sesión para jugar'}
          </Button>
          {error ? <p className="pc-error-text" role="alert">{error}</p> : null}
          {result ? (
            <div className="pc-result" aria-live="polite">
              <Badge tone={result.round.payout > 0 ? 'success' : 'muted'}>{result.round.payout > 0 ? 'Premio virtual' : 'Sin premio'}</Badge>
              <h2>{result.round.payout > 0 ? `+${formatCredits(result.round.payout)} créditos` : 'Buena suerte la próxima'}</h2>
              {game.id === 'midnight-dice' ? <p>Dado: {(result.round.result as { roll: number }).roll} · predicción: {(result.round.result as { prediction: number }).prediction}</p> : null}
              {game.id === 'golden-reels' ? <p className="pc-reels">{(result.round.result as { reels: string[] }).reels.join(' · ')}</p> : null}
              {game.id === 'champagne-drop' ? <p>Multiplicador: {(result.round.result as { factor: number }).factor}×</p> : null}
              <p>Nuevo balance: <strong>◆ {formatCredits(result.balance.balance)}</strong></p>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
