import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Spinner, TextInput } from '@premium/design-system';
import { getErrorMessage } from '@premium/player-experience';
import { useAuth } from '../auth';

export function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === 'register') {
        await register(email, password);
      } else {
        await login(email, password);
      }
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? '/profile');
    } catch (reason: unknown) {
      setError(getErrorMessage(reason));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pc-page pc-auth-page">
      <Card className="pc-auth-card">
        <span className="pc-eyebrow">Acceso premium</span>
        <h1>{mode === 'register' ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}</h1>
        <p>{mode === 'register' ? 'Recibirás 1.000 créditos virtuales de bienvenida.' : 'Entra para continuar con tus créditos virtuales.'}</p>
        <form onSubmit={submit} className="pc-form">
          <TextInput label="Email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <TextInput label="Contraseña" type="password" required minLength={8} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} />
          {error ? <p className="pc-error-text" role="alert">{error}</p> : null}
          <Button type="submit" disabled={loading}>{loading ? <Spinner label="Autenticando" /> : mode === 'register' ? 'Crear cuenta' : 'Entrar'}</Button>
        </form>
        <button type="button" className="pc-link-button" onClick={() => setSearchParams(mode === 'register' ? {} : { mode: 'register' })}>
          {mode === 'register' ? 'Ya tengo cuenta' : 'Crear una cuenta'}
        </button>
      </Card>
    </div>
  );
}
