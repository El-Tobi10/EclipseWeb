import { Link } from 'react-router-dom';
import type { Manga } from '../types';
import './Card.css';

interface Props {
  manga: Manga;
  showFavButton?: boolean;
  isFav?: boolean;
  onFavToggle?: () => void;
}

export default function MangaCard({ manga, showFavButton, isFav, onFavToggle }: Props) {
  const img = manga.images?.webp?.large_image_url || manga.images?.jpg?.image_url || manga.images?.webp?.image_url || '';

  return (
    <div className="card">
      <Link to={`/manga/${manga.mal_id}`} className="card-link">
        <div className="card-img-wrap">
          <img src={img} alt={manga.title} className="card-img" loading="lazy" />
          {manga.score && <span className="card-score">⭐ {manga.score.toFixed(1)}</span>}
          <span className="card-type">Manga</span>
        </div>
        <div className="card-body">
          <h3 className="card-title">{manga.title}</h3>
          {manga.chapters && <p className="card-meta">{manga.chapters} caps</p>}
          {manga.genres?.length > 0 && (
            <div className="card-genres">
              {manga.genres.slice(0, 2).map(g => (
                <span key={g.name} className="genre-tag">{g.name}</span>
              ))}
            </div>
          )}
        </div>
      </Link>
      {showFavButton && onFavToggle && (
        <button className={`fav-btn ${isFav ? 'active' : ''}`} onClick={onFavToggle} title={isFav ? 'Quitar favorito' : 'Agregar favorito'}>
          {isFav ? '❤️' : '🤍'}
        </button>
      )}
    </div>
  );
}
