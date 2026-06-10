import { Link } from 'react-router-dom';
import type { Anime } from '../types';
import './Card.css';

interface Props {
  anime: Anime;
  showFavButton?: boolean;
  isFav?: boolean;
  onFavToggle?: () => void;
}

export default function AnimeCard({ anime, showFavButton, isFav, onFavToggle }: Props) {
  const img = anime.images?.webp?.large_image_url || anime.images?.jpg?.image_url || anime.images?.webp?.image_url || '';

  return (
    <div className="card">
      <Link to={`/anime/${anime.mal_id}`} className="card-link">
        <div className="card-img-wrap">
          <img src={img} alt={anime.title} className="card-img" loading="lazy" />
          {anime.score && <span className="card-score">⭐ {anime.score.toFixed(1)}</span>}
          {anime.type && <span className="card-type">{anime.type}</span>}
        </div>
        <div className="card-body">
          <h3 className="card-title">{anime.title}</h3>
          {anime.episodes && <p className="card-meta">{anime.episodes} eps</p>}
          {anime.genres?.length > 0 && (
            <div className="card-genres">
              {anime.genres.slice(0, 2).map(g => (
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
