import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getMangaById, getMangaCharacters, getMangaRecommendations } from '../api/jikan';
import type { Manga, CharacterRole } from '../types';
import Spinner from '../components/Spinner';
import { useFavorites } from '../hooks/useFavorites';
import './DetailPage.css';

interface Recommendation {
  entry: { mal_id: number; title: string; images: { jpg: { image_url: string } } };
}

export default function MangaDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const mangaId = Number(id);
  const [manga, setManga] = useState<Manga | null>(null);
  const [characters, setCharacters] = useState<CharacterRole[]>([]);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    setError('');
    setManga(null);
    setCharacters([]);
    setRecs([]);

    getMangaById(mangaId)
      .then(r => {
        setManga(r.data);
        setLoading(false);
        return Promise.all([
          getMangaCharacters(mangaId).catch(() => ({ data: [] })),
          getMangaRecommendations(mangaId).catch(() => ({ data: [] })),
        ]);
      })
      .then(([chars, recsData]) => {
        setCharacters((chars.data as CharacterRole[]).slice(0, 12));
        setRecs((recsData.data as Recommendation[]).slice(0, 8));
      })
      .catch(() => { setError('No se pudo cargar el manga.'); setLoading(false); });
  }, [mangaId]);

  const toggleFav = () => {
    if (!manga) return;
    if (isFavorite(manga.mal_id, 'manga')) {
      removeFavorite(manga.mal_id, 'manga');
    } else {
      addFavorite({ id: manga.mal_id, title: manga.title, imageUrl: manga.images?.jpg?.image_url || '', type: 'manga', score: manga.score });
    }
  };

  if (loading) return <Spinner />;
  if (error || !manga) return <div className="detail-error"><p>{error || 'No encontrado'}</p><button onClick={() => navigate(-1)}>← Volver</button></div>;

  const img = manga.images?.webp?.large_image_url || manga.images?.jpg?.image_url || '';
  const fav = isFavorite(manga.mal_id, 'manga');

  return (
    <div className="detail-page">
      <button className="back-btn" onClick={() => navigate(-1)}>← Volver</button>

      <div className="detail-hero">
        <div className="detail-img-wrap">
          <img src={img} alt={manga.title} className="detail-img" />
        </div>
        <div className="detail-info">
          <h1 className="detail-title">{manga.title}</h1>
          {manga.title_japanese && <p className="detail-jp">{manga.title_japanese}</p>}

          <div className="detail-tags">
            <span className="tag tag-type">Manga</span>
            {manga.status && <span className="tag tag-status">{manga.status}</span>}
            {manga.score && <span className="tag tag-score">⭐ {manga.score}</span>}
          </div>

          <div className="detail-stats">
            {manga.chapters && <div className="stat"><span className="stat-label">Capítulos</span><span className="stat-val">{manga.chapters}</span></div>}
            {manga.volumes && <div className="stat"><span className="stat-label">Volúmenes</span><span className="stat-val">{manga.volumes}</span></div>}
            {manga.rank && <div className="stat"><span className="stat-label">Ranking</span><span className="stat-val">#{manga.rank}</span></div>}
            {manga.popularity && <div className="stat"><span className="stat-label">Popularidad</span><span className="stat-val">#{manga.popularity}</span></div>}
            {manga.authors?.length > 0 && <div className="stat"><span className="stat-label">Autor/es</span><span className="stat-val">{manga.authors.map(a => a.name).join(', ')}</span></div>}
            {manga.published?.string && <div className="stat"><span className="stat-label">Publicación</span><span className="stat-val">{manga.published.string}</span></div>}
          </div>

          {(manga.genres?.length > 0 || manga.themes?.length > 0) && (
            <div className="detail-genres">
              {manga.genres?.map(g => <span key={g.name} className="genre-tag">{g.name}</span>)}
              {manga.themes?.map(t => <span key={t.name} className="genre-tag theme-tag">{t.name}</span>)}
              {manga.demographics?.map(d => <span key={d.name} className="genre-tag">{d.name}</span>)}
            </div>
          )}

          <button className={`fav-toggle ${fav ? 'fav-active' : ''}`} onClick={toggleFav}>
            {fav ? '❤️ En favoritos' : '🤍 Agregar a favoritos'}
          </button>
        </div>
      </div>

      {manga.synopsis && (
        <section className="detail-section">
          <h2>Sinopsis</h2>
          <p className="synopsis">{manga.synopsis}</p>
        </section>
      )}

      {manga.background && (
        <section className="detail-section">
          <h2>Background</h2>
          <p className="synopsis">{manga.background}</p>
        </section>
      )}

      {manga.serializations?.length > 0 && (
        <section className="detail-section">
          <h2>Publicado en</h2>
          <div className="streaming-list">
            {manga.serializations.map(s => (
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
              <Link key={r.entry.mal_id} to={`/manga/${r.entry.mal_id}`} className="rec-card">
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
