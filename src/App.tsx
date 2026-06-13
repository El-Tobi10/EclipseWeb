import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AnimeList from './pages/AnimeList';
import MangaList from './pages/MangaList';
import AnimeDetail from './pages/AnimeDetail';
import MangaDetail from './pages/MangaDetail';
import CharacterDetail from './pages/CharacterDetail';
import Search from './pages/Search';
import Favorites from './pages/Favorites';
import FAQ from './pages/FAQ';
import Subscription from './pages/Subscription';
import PaymentCallback from './pages/PaymentCallback';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/animes" element={<AnimeList />} />
          <Route path="/mangas" element={<MangaList />} />
          <Route path="/anime/:id" element={<AnimeDetail />} />
          <Route path="/manga/:id" element={<MangaDetail />} />
          <Route path="/personaje/:id" element={<CharacterDetail />} />
          <Route path="/buscar" element={<Search />} />
          <Route path="/favoritos" element={<Favorites />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/suscripcion" element={<Subscription />} />
          <Route path="/pago/resultado" element={<PaymentCallback />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <p>🌒 Eclipse — Desarrollado con ❤️ para fans del anime · Datos por <a href="https://jikan.moe" target="_blank" rel="noopener noreferrer">Jikan API</a></p>
      </footer>
    </BrowserRouter>
  );
}

function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '6rem', color: 'rgba(255,255,255,0.5)' }}>
      <p style={{ fontSize: '4rem' }}>🌑</p>
      <h2 style={{ color: '#e8e0ff' }}>Página no encontrada</h2>
      <a href="/" style={{ color: '#a76cff' }}>← Volver al inicio</a>
    </div>
  );
}
