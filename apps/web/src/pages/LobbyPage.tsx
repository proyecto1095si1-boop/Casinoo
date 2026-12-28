import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Spinner } from '@premium/design-system';
import type { CatalogGame } from '@premium/shared-types';
import { getErrorMessage } from '@premium/player-experience';
import { api } from '../api';
import { useAuth } from '../auth';
import { GameCard } from '../components/GameCard';

export function LobbyPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [games, setGames] = useState<CatalogGame[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | 'slots' | 'instant'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.catalog(), userId ? api.favorites() : Promise.resolve([])])
      .then(([catalog, favoriteGames]) => {
        if (!active) return;
        setGames(catalog);
        setFavorites(favoriteGames);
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
  }, [userId, retry]);

  const filtered = useMemo(() => games.filter((game) => {
    const matchesSearch = `${game.name} ${game.description}`.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || game.category === category;
    const matchesFavorites = !favoritesOnly || favorites.includes(game.id);
    return matchesSearch && matchesCategory && matchesFavorites;
  }), [games, search, category, favoritesOnly, favorites]);

  const toggleFavorite = async (game: CatalogGame) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      if (favorites.includes(game.id)) {
        await api.removeFavorite(game.id);
        setFavorites((current) => current.filter((id) => id !== game.id));
      } else {
        await api.addFavorite(game.id);
        setFavorites((current) => [...current, game.id]);
      }
    } catch (reason: unknown) {
      setError(getErrorMessage(reason));
    }
  };

  const toggleFavoritesOnly = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setFavoritesOnly((current) => !current);
  };

  return (
    <div className="pc-page">
      <div className="pc-section-heading">
        <div>
          <span className="pc-eyebrow">Colección premium</span>
          <h1>Lobby de juegos</h1>
        </div>
        <input
          className="pc-search"
          type="search"
          placeholder="Buscar juegos"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Buscar juegos"
        />
      </div>
      <div className="pc-filters" aria-label="Filtrar juegos">
        {(['all', 'slots', 'instant'] as const).map((item) => (
          <button key={item} type="button" className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>
            {item === 'all' ? 'Todos' : item === 'slots' ? 'Tragamonedas' : 'Instantáneos'}
          </button>
        ))}
        <button type="button" className={favoritesOnly ? 'active' : ''} aria-pressed={favoritesOnly} onClick={toggleFavoritesOnly}>
          ★ Favoritos
        </button>
      </div>
      {loading ? <div className="pc-state"><Spinner label="Cargando catálogo" /><p>Cargando catálogo...</p></div> : null}
      {error ? (
        <Card className="pc-state pc-error">
          <h2>No se pudo cargar el lobby</h2>
          <p>{error}</p>
          <Button onClick={() => setRetry((value) => value + 1)}>Reintentar</Button>
        </Card>
      ) : null}
      {!loading && !error ? (
        <div className="pc-game-grid">
          {filtered.map((game) => <GameCard key={game.id} game={game} favorite={favorites.includes(game.id)} onToggleFavorite={toggleFavorite} />)}
        </div>
      ) : null}
      {!loading && !error && filtered.length === 0 ? (
        <p className="pc-empty">{favoritesOnly ? 'No tienes favoritos que coincidan con los filtros.' : 'No hay juegos que coincidan con la búsqueda.'}</p>
      ) : null}
    </div>
  );
}
