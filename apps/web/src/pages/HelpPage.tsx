import { Card } from '@premium/design-system';

export function HelpPage() {
  return (
    <div className="pc-page pc-help-page">
      <span className="pc-eyebrow">Guía del jugador</span>
      <h1>Acerca de los créditos virtuales</h1>
      <div className="pc-help-grid">
        <Card><h2>Entretenimiento solamente</h2><p>Los créditos no tienen valor monetario y no pueden canjearse por premios, dinero u otros bienes.</p></Card>
        <Card><h2>Sin operaciones financieras</h2><p>No hay depósitos, retiros, compras, transferencias entre usuarios ni conversión a dinero.</p></Card>
        <Card><h2>Control del servidor</h2><p>El backend valida cada apuesta, registra cada movimiento y evita duplicados con claves de idempotencia.</p></Card>
        <Card><h2>Proveedor simulado</h2><p>Los juegos son propios y de demostración. No representan integraciones con proveedores comerciales.</p></Card>
      </div>
    </div>
  );
}
