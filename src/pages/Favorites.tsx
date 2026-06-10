import { Link } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';
import './Favorites.css';

export default function Favorites() {
  const { favorites, removeFavorite } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="favs-empty">
        <p className="favs-empty-icon">🌒</p>
        <h2>Todavía no tenés favoritos</h2>
        <p>Explorá animes y mangas y guardá los que más te gusten.</p>
        <Link to="/" className="favs-explore-btn">Explorar</Link>
      </div>
    );
  }

  const animes = favorites.filter(f => f.type === 'anime');
  const mangas = favorites.filter(f => f.type === 'manga');

  return (
    <div className="favs-page">
      <h1 className="favs-title">❤️ Mis Favoritos</h1>

      {animes.length > 0 && (
        <section className="favs-section">
          <h2 className="favs-section-title">Animes ({animes.length})</h2>
          <div className="favs-grid">
            {animes.map(f => (
              <div key={f.id} className="fav-item">
                <Link to={`/anime/${f.id}`} className="fav-link">
                  <img src={f.imageUrl} alt={f.title} />
                  <p>{f.title}</p>
                  {f.score && <span>⭐ {f.score}</span>}
                </Link>
                <button className="fav-remove" onClick={() => removeFavorite(f.id, 'anime')} title="Quitar">✕</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {mangas.length > 0 && (
        <section className="favs-section">
          <h2 className="favs-section-title">Mangas ({mangas.length})</h2>
          <div className="favs-grid">
            {mangas.map(f => (
              <div key={f.id} className="fav-item">
                <Link to={`/manga/${f.id}`} className="fav-link">
                  <img src={f.imageUrl} alt={f.title} />
                  <p>{f.title}</p>
                  {f.score && <span>⭐ {f.score}</span>}
                </Link>
                <button className="fav-remove" onClick={() => removeFavorite(f.id, 'manga')} title="Quitar">✕</button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
