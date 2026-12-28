import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Spinner } from '@premium/design-system';
import { getErrorMessage } from '@premium/player-experience';
import type { CatalogGame } from '@premium/shared-types';
import { api } from '../api';

export function HomePage() {
  const [games, setGames] = useState<CatalogGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api.catalog()
      .then((catalog) => {
        if (active) setGames(catalog);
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
  }, [retry]);

  return (
    <div className="pc-page">
      <section className="pc-hero">
        <div className="pc-hero-copy">
          <Badge>Entretenimiento premium</Badge>
          <h1>Elegancia en cada <span>giro.</span></h1>
          <p>Descubre un lobby de casino con créditos virtuales, diseño inmersivo y juegos de demostración propios.</p>
          <div className="pc-hero-actions">
            <Link to="/lobby"><Button>Explorar el lobby</Button></Link>
            <Link to="/help"><Button variant="secondary">Cómo funciona</Button></Link>
          </div>
          <p className="pc-hero-note">Créditos sin valor monetario. Sin depósitos, retiros ni premios canjeables.</p>
        </div>
        <div className="pc-hero-art" aria-hidden="true">
          <div className="pc-hero-chip">◆</div>
          <div className="pc-hero-card">PREMIUM</div>
        </div>
      </section>
      <section className="pc-feature-grid">
        <Card className="pc-feature"><h3>Catálogo seleccionado</h3><p>Dice, slots y drop con resultados generados en el servidor.</p></Card>
        <Card className="pc-feature"><h3>Crédito controlado</h3><p>Saldo, movimientos e idempotencia gestionados por PostgreSQL.</p></Card>
        <Card className="pc-feature"><h3>Experiencia responsive</h3><p>Navegación moderna para escritorio y teléfonos.</p></Card>
      </section>
      <section className="pc-featured-section">
        <div className="pc-section-heading">
          <div>
            <span className="pc-eyebrow">Selección premium</span>
            <h2>Juegos destacados</h2>
          </div>
          <Link to="/lobby" className="pc-link-button">Ver lobby completo</Link>
        </div>
        {loading ? <div className="pc-state"><Spinner label="Cargando destacados" /><p>Cargando juegos destacados...</p></div> : null}
        {error ? (
          <Card className="pc-state pc-error">
            <p>{error}</p>
            <Button onClick={() => setRetry((value) => value + 1)}>Reintentar</Button>
          </Card>
        ) : null}
        {!loading && !error ? (
          <div className="pc-game-grid">
            {games.slice(0, 3).map((game) => (
              <Card key={game.id} className="pc-featured-card">
                <Link to={game.launchUrl}>
                  <img src={game.imageUrl} alt={`Arte de ${game.name}`} className="pc-featured-image" />
                </Link>
                <div className="pc-featured-body">
                  <Badge>{game.category === 'slots' ? 'Tragamonedas' : 'Instantáneo'}</Badge>
                  <h3>{game.name}</h3>
                  <p>{game.description}</p>
                  <Link to={game.launchUrl} className="pc-button pc-button-secondary">Jugar</Link>
                </div>
              </Card>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
