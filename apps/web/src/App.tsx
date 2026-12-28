import { Route, Routes } from 'react-router-dom';
import { NavBar } from './components/NavBar';
import { HomePage } from './pages/HomePage';
import { LobbyPage } from './pages/LobbyPage';
import { GamePage } from './pages/GamePage';
import { AuthPage } from './pages/AuthPage';
import { ProfilePage } from './pages/ProfilePage';
import { HelpPage } from './pages/HelpPage';

export function App() {
  return (
    <div className="pc-app">
      <NavBar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lobby" element={<LobbyPage key="lobby" />} />
          <Route path="/favoritos" element={<LobbyPage key="favorites" favoritesOnly title="Mis favoritos" eyebrow="Tu selección premium" />} />
          <Route path="/categorias/slots" element={<LobbyPage key="slots" initialCategory="slots" title="Tragamonedas" eyebrow="Categoría premium" />} />
          <Route path="/games/:gameId" element={<GamePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <footer className="pc-footer">PREMIUM CASINO · Credits virtuales sin valor monetario</footer>
    </div>
  );
}
