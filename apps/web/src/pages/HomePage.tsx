import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '@premium/design-system';

export function HomePage() {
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
    </div>
  );
}
