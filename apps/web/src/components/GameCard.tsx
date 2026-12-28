import { Link } from 'react-router-dom';
import { Badge, Card } from '@premium/design-system';
import type { CatalogGame } from '@premium/shared-types';

export function GameCard({ game, favorite, onToggleFavorite }: { game: CatalogGame; favorite: boolean; onToggleFavorite: (game: CatalogGame) => void }) {
  return (
    <Card className="pc-game-card">
      <Link to={game.launchUrl} className="pc-game-image-link">
        <img src={game.imageUrl} alt={`Arte de ${game.name}`} className="pc-game-image" />
      </Link>
      <div className="pc-game-card-body">
        <div className="pc-game-card-heading">
          <div>
            <Badge tone="gold">{game.category === 'slots' ? 'Tragamonedas' : 'Instantáneo'}</Badge>
            <h3>{game.name}</h3>
          </div>
          <button
            type="button"
            className={`pc-favorite${favorite ? ' active' : ''}`}
            aria-label={favorite ? `Quitar ${game.name} de favoritos` : `Añadir ${game.name} a favoritos`}
            onClick={() => onToggleFavorite(game)}
          >
            {favorite ? '★' : '☆'}
          </button>
        </div>
        <p>{game.description}</p>
        <div className="pc-game-card-footer">
          <span>{game.providerName}</span>
          <Link to={game.launchUrl} className="pc-button pc-button-secondary">Jugar</Link>
        </div>
      </div>
    </Card>
  );
}
