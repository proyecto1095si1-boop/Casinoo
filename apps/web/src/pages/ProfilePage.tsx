import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Spinner } from '@premium/design-system';
import { formatCredits, getErrorMessage } from '@premium/player-experience';
import type { HistoryResponse } from '@premium/shared-types';
import { api } from '../api';
import { useAuth } from '../auth';

export function ProfilePage() {
  const { user, balance, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    api.history()
      .then((value) => {
        if (active) setHistory(value);
      })
      .catch((reason: unknown) => {
        if (active) setError(getErrorMessage(reason));
      });
    return () => {
      active = false;
    };
  }, [userId]);

  if (authLoading) {
    return <div className="pc-state"><Spinner label="Cargando perfil" /></div>;
  }
  if (!user) {
    return <Card className="pc-state"><h1>Inicia sesión</h1><p>Accede para ver tu balance y historial.</p><Link to="/auth"><Button>Entrar</Button></Link></Card>;
  }

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="pc-page">
      <div className="pc-section-heading">
        <div>
          <span className="pc-eyebrow">Cuenta del jugador</span>
          <h1>{user.email}</h1>
          <Badge tone={user.role === 'admin' ? 'gold' : 'muted'}>{user.role}</Badge>
        </div>
        <Button variant="secondary" onClick={signOut}>Cerrar sesión</Button>
      </div>
      <Card className="pc-balance-card">
        <span>Balance virtual</span>
        <strong>◆ {formatCredits(balance?.balance ?? history?.balance.balance ?? 0)}</strong>
        <p>Sin valor monetario. No se puede comprar, transferir ni canjear.</p>
      </Card>
      {error ? <p className="pc-error-text" role="alert">{error}</p> : null}
      {!history && !error ? <div className="pc-state"><Spinner label="Cargando historial" /></div> : null}
      {history ? (
        <div className="pc-history-grid">
          <Card className="pc-history-card">
            <h2>Movimientos</h2>
            <div className="pc-table-wrap">
              <table>
                <thead><tr><th>Tipo</th><th>Importe</th><th>Balance</th><th>Fecha</th></tr></thead>
                <tbody>
                  {history.entries.map((entry) => (
                    <tr key={entry.id}>
                      <td>{entry.type === 'INITIAL_GRANT' ? 'Bienvenida' : entry.type === 'BET' ? 'Apuesta' : entry.type === 'WIN' ? 'Premio' : 'Ajuste'}</td>
                      <td className={entry.amount >= 0 ? 'pc-positive' : 'pc-negative'}>{entry.amount >= 0 ? '+' : ''}{formatCredits(entry.amount)}</td>
                      <td>{formatCredits(entry.balanceAfter)}</td>
                      <td>{new Date(entry.createdAt).toLocaleString('es-ES')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card className="pc-history-card">
            <h2>Rondas</h2>
            <div className="pc-table-wrap">
              <table>
                <thead><tr><th>Juego</th><th>Apuesta</th><th>Premio</th><th>Fecha</th></tr></thead>
                <tbody>
                  {history.rounds.map((round) => (
                    <tr key={round.id}>
                      <td>{round.gameId}</td>
                      <td>{formatCredits(round.betAmount)}</td>
                      <td>{formatCredits(round.payout)}</td>
                      <td>{new Date(round.createdAt).toLocaleString('es-ES')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
