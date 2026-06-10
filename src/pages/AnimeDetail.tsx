import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { getAnimeById, getAnimeCharacters, getAnimeRecommendations } from '../api/jikan';
import type { Anime, CharacterRole } from '../types';
import Spinner from '../components/Spinner';
import { useFavorites } from '../hooks/useFavorites';
import './DetailPage.css';

interface Recommendation {
  entry: { mal_id: number; title: string; images: { jpg: { image_url: string } } };
}

export default function AnimeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const animeId = Number(id);
  const [anime, setAnime] = useState<Anime | null>(null);
  const [characters, setCharacters] = useState<CharacterRole[]>([]);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    setError('');
    setAnime(null);
    setCharacters([]);
    setRecs([]);

    getAnimeById(animeId)
      .then(r => {
        setAnime(r.data);
        setLoading(false);
        return Promise.all([
          getAnimeCharacters(animeId).catch(() => ({ data: [] })),
          getAnimeRecommendations(animeId).catch(() => ({ data: [] })),
        ]);
      })
      .then(([chars, recsData]) => {
        setCharacters((chars.data as CharacterRole[]).slice(0, 12));
        setRecs((recsData.data as Recommendation[]).slice(0, 8));
      })
      .catch(() => { setError('No se pudo cargar el anime.'); setLoading(false); });
  }, [animeId]);

  const toggleFav = () => {
    if (!anime) return;
    if (isFavorite(anime.mal_id, 'anime')) {
      removeFavorite(anime.mal_id, 'anime');
    } else {
      addFavorite({ id: anime.mal_id, title: anime.title, imageUrl: anime.images?.jpg?.image_url || '', type: 'anime', score: anime.score });
    }
  };

  if (loading) return <Spinner />;
  if (error || !anime) return <div className="detail-error"><p>{error || 'No encontrado'}</p><button onClick={() => navigate(-1)}>← Volver</button></div>;

  const img = anime.images?.webp?.large_image_url || anime.images?.jpg?.image_url || '';
  const fav = isFavorite(anime.mal_id, 'anime');

  return (
    <div className="detail-page">
      <button className="back-btn" onClick={() => navigate(-1)}>← Volver</button>

      <div className="detail-hero">
        <div className="detail-img-wrap">
          <img src={img} alt={anime.title} className="detail-img" />
        </div>
        <div className="detail-info">
          <h1 className="detail-title">{anime.title}</h1>
          {anime.title_japanese && <p className="detail-jp">{anime.title_japanese}</p>}

          <div className="detail-tags">
            {anime.type && <span className="tag tag-type">{anime.type}</span>}
            {anime.status && <span className="tag tag-status">{anime.status}</span>}
            {anime.score && <span className="tag tag-score">⭐ {anime.score}</span>}
            {anime.rating && <span className="tag">{anime.rating}</span>}
          </div>

          <div className="detail-stats">
            {anime.episodes && <div className="stat"><span className="stat-label">Episodios</span><span className="stat-val">{anime.episodes}</span></div>}
            {anime.duration && <div className="stat"><span className="stat-label">Duración</span><span className="stat-val">{anime.duration}</span></div>}
            {anime.season && <div className="stat"><span className="stat-label">Temporada</span><span className="stat-val">{anime.season} {anime.year}</span></div>}
            {anime.studios?.length > 0 && <div className="stat"><span className="stat-label">Estudio</span><span className="stat-val">{anime.studios.map(s => s.name).join(', ')}</span></div>}
          </div>

          {anime.genres?.length > 0 && (
            <div className="detail-genres">
              {anime.genres.map(g => <span key={g.name} className="genre-tag">{g.name}</span>)}
              {anime.themes?.map(t => <span key={t.name} className="genre-tag theme-tag">{t.name}</span>)}
            </div>
          )}

          <button className={`fav-toggle ${fav ? 'fav-active' : ''}`} onClick={toggleFav}>
            {fav ? '❤️ En favoritos' : '🤍 Agregar a favoritos'}
          </button>
        </div>
      </div>

      {anime.synopsis && (
        <section className="detail-section">
          <h2>Sinopsis</h2>
          <p className="synopsis">{anime.synopsis}</p>
        </section>
      )}

      {anime.trailer?.youtube_id && (
        <section className="detail-section">
          <h2>Trailer</h2>
          <div className="video-wrap">
            <iframe
              src={`https://www.youtube.com/embed/${anime.trailer.youtube_id}`}
              title="Trailer"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}

      {(anime.theme?.openings?.length ?? 0) > 0 && (
        <section className="detail-section">
          <h2>Openings</h2>
          <ul className="openings-list">
            {anime.theme!.openings.map((op, i) => <li key={i}>{op}</li>)}
          </ul>
        </section>
      )}

      {(anime.streaming?.length ?? 0) > 0 && (
        <section className="detail-section">
          <h2>Dónde ver</h2>
          <div className="streaming-list">
            {anime.streaming!.map(s => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="streaming-link">{s.name}</a>
            ))}
          </div>
        </section>
      )}

      {characters.length > 0 && (
        <section className="detail-section">
          <h2>Personajes</h2>
          <div className="char-grid">
            {characters.map(c => (
              <Link key={c.character.mal_id} to={`/personaje/${c.character.mal_id}`} className="char-card">
                <img src={c.character.images?.jpg?.image_url || ''} alt={c.character.name} />
                <p>{c.character.name}</p>
                <span>{c.role}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recs.length > 0 && (
        <section className="detail-section">
          <h2>Recomendaciones</h2>
          <div className="recs-grid">
            {recs.map((r) => (
              <Link key={r.entry.mal_id} to={`/anime/${r.entry.mal_id}`} className="rec-card">
                <img src={r.entry.images?.jpg?.image_url || ''} alt={r.entry.title} />
                <p>{r.entry.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
