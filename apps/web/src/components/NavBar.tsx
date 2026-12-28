import { Link, NavLink } from 'react-router-dom';
import { formatCredits } from '@premium/player-experience';
import { useAuth } from '../auth';

export function NavBar() {
  const { user, balance } = useAuth();
  const adminUrl = import.meta.env.VITE_ADMIN_URL ?? 'http://127.0.0.1:5174';
  const linkClass = ({ isActive }: { isActive: boolean }) => `pc-nav-link${isActive ? ' active' : ''}`;
  return (
    <header className="pc-nav">
      <Link to="/" className="pc-brand">PREMIUM <span>CASINO</span></Link>
      <nav className="pc-nav-links" aria-label="Navegación principal">
        <NavLink to="/" className={linkClass}>Inicio</NavLink>
        <NavLink to="/lobby" className={linkClass}>Lobby</NavLink>
        <NavLink to="/favoritos" className={linkClass}>Favoritos</NavLink>
        <NavLink to="/help" className={linkClass}>Ayuda</NavLink>
      </nav>
      <div className="pc-nav-actions">
        {user && balance ? <span className="pc-balance">◆ {formatCredits(balance.balance)}</span> : null}
        {user?.role === 'admin' ? <a href={adminUrl} target="_blank" rel="noreferrer" className="pc-nav-link">Admin</a> : null}
        {user ? (
          <Link to="/profile" className="pc-nav-link">Perfil</Link>
        ) : (
          <>
            <Link to="/auth" className="pc-nav-link">Entrar</Link>
            <Link to="/auth?mode=register" className="pc-button pc-button-primary pc-nav-cta">Crear cuenta</Link>
          </>
        )}
      </div>
    </header>
  );
}
