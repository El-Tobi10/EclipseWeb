import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getCharacterById } from '../api/jikan';
import type { CharacterData } from '../types';
import Spinner from '../components/Spinner';
import './DetailPage.css';
import './CharacterDetail.css';

export default function CharacterDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const charId = Number(id);
  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getCharacterById(charId)
      .then(r => { setCharacter(r.data); setLoading(false); })
      .catch(() => { setError('No se pudo cargar el personaje.'); setLoading(false); });
  }, [charId]);

  if (loading) return <Spinner />;
  if (error || !character) return <div className="detail-error"><p>{error || 'No encontrado'}</p><button onClick={() => navigate(-1)}>← Volver</button></div>;

  const img = character.images?.webp?.image_url || character.images?.jpg?.image_url || '';

  return (
    <div className="detail-page">
      <button className="back-btn" onClick={() => navigate(-1)}>← Volver</button>

      <div className="detail-hero">
        <div className="detail-img-wrap char-img-wrap">
          <img src={img} alt={character.name || ''} className="detail-img" />
        </div>
        <div className="detail-info">
          <h1 className="detail-title">{character.name}</h1>
          {character.name_kanji && <p className="detail-jp">{character.name_kanji}</p>}

          {character.nicknames && character.nicknames.length > 0 && (
            <div className="detail-tags">
              {character.nicknames.map(n => <span key={n} className="tag">{n}</span>)}
            </div>
          )}
        </div>
      </div>

      {character.about && (
        <section className="detail-section">
          <h2>Sobre el personaje</h2>
          <p className="synopsis">{character.about}</p>
        </section>
      )}

      {character.anime?.length > 0 && (
        <section className="detail-section">
          <h2>Apariciones en Anime</h2>
          <div className="appearance-list">
            {character.anime.map((a, i) => (
              <Link key={i} to={`/anime/${a.anime?.mal_id}`} className="appearance-item">
                <span className="appearance-title">{a.anime?.title || 'Desconocido'}</span>
                {a.role && <span className="appearance-role">{a.role}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {character.manga?.length > 0 && (
        <section className="detail-section">
          <h2>Apariciones en Manga</h2>
          <div className="appearance-list">
            {character.manga.map((m, i) => (
              <Link key={i} to={`/manga/${m.manga?.mal_id}`} className="appearance-item">
                <span className="appearance-title">{m.manga?.title || 'Desconocido'}</span>
                {m.role && <span className="appearance-role">{m.role}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
