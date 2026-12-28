import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApiClientError } from '@premium/api-client';
import { Button, Card, Spinner, TextInput } from '@premium/design-system';
import { getErrorMessage } from '@premium/player-experience';
import type { AdminOverview, CatalogGame } from '@premium/shared-types';
import { api } from './api';

type Status = 'loading' | 'anonymous' | 'forbidden' | 'ready' | 'error';

export function App() {
  const [status, setStatus] = useState<Status>('loading');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [games, setGames] = useState<CatalogGame[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const [nextOverview, catalog] = await Promise.all([api.adminOverview(), api.catalog()]);
      setOverview(nextOverview);
      setGames(catalog);
      setStatus('ready');
    } catch (reason: unknown) {
      if (reason instanceof ApiClientError && reason.status === 401) {
        setStatus('anonymous');
      } else if (reason instanceof ApiClientError && reason.status === 403) {
        setStatus('forbidden');
      } else {
        setError(getErrorMessage(reason));
        setStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.login(email, password);
      await load();
    } catch (reason: unknown) {
      setError(getErrorMessage(reason));
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'loading') {
    return <div className="pc-admin"><Spinner label="Cargando administración" /></div>;
  }
  if (status === 'anonymous' || status === 'forbidden' || status === 'error') {
    return (
      <div className="pc-admin">
        <Card className="pc-login">
          <h1>Acceso de administración</h1>
          {status === 'forbidden' ? <p className="pc-error-text">La cuenta no tiene rol de administrador.</p> : null}
          {error ? <p className="pc-error-text">{error}</p> : null}
          {status !== 'forbidden' ? (
            <form className="pc-form" onSubmit={login}>
              <TextInput label="Email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              <TextInput label="Contraseña" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} />
              <Button type="submit" disabled={submitting}>{submitting ? <Spinner label="Entrando" /> : 'Entrar'}</Button>
            </form>
          ) : null}
          {status === 'error' ? <Button variant="secondary" onClick={load}>Reintentar</Button> : null}
        </Card>
      </div>
    );
  }

  return (
    <div className="pc-admin">
      <header className="pc-admin-header">
        <h1>PREMIUM <span>ADMIN</span></h1>
        <Button variant="secondary" onClick={load}>Actualizar</Button>
      </header>
      <section className="pc-stats">
        <Card className="pc-stat"><span>Usuarios</span><strong>{overview?.users ?? 0}</strong></Card>
        <Card className="pc-stat"><span>Rondas</span><strong>{overview?.rounds ?? 0}</strong></Card>
        <Card className="pc-stat"><span>Movimientos</span><strong>{overview?.ledgerEntries ?? 0}</strong></Card>
      </section>
      <Card className="pc-admin-section">
        <h2>Catálogo</h2>
        <div className="pc-table-wrap">
          <table>
            <thead><tr><th>Juego</th><th>Proveedor</th><th>Categoría</th><th>Disponibilidad</th></tr></thead>
            <tbody>{games.map((game) => <tr key={game.id}><td>{game.name}</td><td>{game.providerName}</td><td>{game.category}</td><td>{game.available ? 'Disponible' : 'No disponible'}</td></tr>)}</tbody>
          </table>
        </div>
      </Card>
      <Card className="pc-admin-section">
        <h2>Rondas recientes</h2>
        <div className="pc-table-wrap">
          <table>
            <thead><tr><th>Juego</th><th>Apuesta</th><th>Premio</th><th>Fecha</th></tr></thead>
            <tbody>{overview?.recentRounds.map((round) => <tr key={round.id}><td>{round.gameId}</td><td>{round.betAmount}</td><td>{round.payout}</td><td>{new Date(round.createdAt).toLocaleString('es-ES')}</td></tr>)}</tbody>
          </table>
        </div>
      </Card>
      <Card className="pc-admin-section">
        <h2>Auditoría</h2>
        <div className="pc-table-wrap">
          <table>
            <thead><tr><th>Acción</th><th>Actor</th><th>Fecha</th></tr></thead>
            <tbody>{overview?.auditEvents.map((event) => <tr key={event.id}><td>{event.action}</td><td>{event.actorUserId ?? 'Sistema'}</td><td>{new Date(event.createdAt).toLocaleString('es-ES')}</td></tr>)}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
