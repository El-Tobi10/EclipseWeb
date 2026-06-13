import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/buscar?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setMenuOpen(false);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🌒</span>
          <span className="brand-name">Eclipse</span>
        </Link>

        <form className="navbar-search" onSubmit={handleSearch}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar anime o manga..."
            className="search-input"
          />
          <button type="submit" className="search-btn">🔍</button>
        </form>

        <button className="hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
          <span /><span /><span />
        </button>

        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <li><Link to="/" onClick={() => setMenuOpen(false)}>Inicio</Link></li>
          <li><Link to="/animes" onClick={() => setMenuOpen(false)}>Animes</Link></li>
          <li><Link to="/mangas" onClick={() => setMenuOpen(false)}>Mangas</Link></li>
          <li><Link to="/buscar" onClick={() => setMenuOpen(false)}>Buscar</Link></li>
          <li><Link to="/favoritos" onClick={() => setMenuOpen(false)}>❤️ Favoritos</Link></li>
          <li><Link to="/suscripcion" onClick={() => setMenuOpen(false)}>⭐ Premium</Link></li>
          <li><Link to="/faq" onClick={() => setMenuOpen(false)}>FAQ</Link></li>
        </ul>
      </div>
    </nav>
  );
}
