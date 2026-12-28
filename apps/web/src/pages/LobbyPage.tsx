import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Card, Spinner } from '@premium/design-system';
import type { CatalogGame } from '@premium/shared-types';
import { getErrorMessage } from '@premium/player-experience';
import { api } from '../api';
import { useAuth } from '../auth';
import { GameCard } from '../components/GameCard';

interface LobbyPageProps {
  initialCategory?: 'all' | 'slots' | 'instant';
  favoritesOnly?: boolean;
  title?: string;
  eyebrow?: string;
}

export function LobbyPage({
  initialCategory = 'all',
  favoritesOnly = false,
  title = 'Lobby de juegos',
  eyebrow = 'Colección premium'
}: LobbyPageProps) {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [games, setGames] = useState<CatalogGame[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [favoritesFilter, setFavoritesFilter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const userId = user?.id;
  const showFavorites = favoritesOnly || favoritesFilter;

  useEffect(() => {
    if (favoritesOnly && !authLoading && !user) {
      navigate('/auth', { state: { from: location.pathname }, replace: true });
    }
  }, [favoritesOnly, authLoading, user, navigate, location.pathname]);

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
    const matchesFavorites = !showFavorites || favorites.includes(game.id);
    return matchesSearch && matchesCategory && matchesFavorites;
  }), [games, search, category, showFavorites, favorites]);

  const requireAuth = () => navigate('/auth', { state: { from: location.pathname } });

  const toggleFavorite = async (game: CatalogGame) => {
    if (!user) {
      requireAuth();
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
      requireAuth();
      return;
    }
    setFavoritesFilter((current) => !current);
  };

  return (
    <div className="pc-page">
      <div className="pc-section-heading">
        <div>
          <span className="pc-eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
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
        {!favoritesOnly ? (
          <button type="button" className={favoritesFilter ? 'active' : ''} aria-pressed={favoritesFilter} onClick={toggleFavoritesOnly}>
            ★ Favoritos
          </button>
        ) : null}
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
        <p className="pc-empty">{showFavorites ? 'No tienes favoritos que coincidan con los filtros.' : 'No hay juegos que coincidan con la búsqueda.'}</p>
      ) : null}
    </div>
  );
}
