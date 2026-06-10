import { useEffect, useState } from 'react';
import { getTopAnime } from '../api/jikan';
import type { Anime } from '../types';
import AnimeCard from '../components/AnimeCard';
import Spinner from '../components/Spinner';
import { useFavorites } from '../hooks/useFavorites';
import './ListPage.css';

export default function AnimeList() {
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(true);
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    getTopAnime(page)
      .then(r => {
        const pag = r.pagination as { has_next_page: boolean };
        setAnimes(prev => page === 1 ? r.data : [...prev, ...r.data]);
        setHasNext(pag.has_next_page);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [page]);

  const toggleFav = (anime: Anime) => {
    const fav = { id: anime.mal_id, title: anime.title, imageUrl: anime.images?.jpg?.image_url || '', type: 'anime' as const, score: anime.score };
    if (isFavorite(anime.mal_id, 'anime')) removeFavorite(anime.mal_id, 'anime');
    else addFavorite(fav);
  };

  return (
    <div className="list-page">
      <h1 className="list-title">🎬 Animes Populares</h1>
      {loading && page === 1 ? <Spinner /> : (
        <>
          <div className="cards-grid">
            {animes.map(a => (
              <AnimeCard key={a.mal_id} anime={a} showFavButton isFav={isFavorite(a.mal_id, 'anime')} onFavToggle={() => toggleFav(a)} />
            ))}
          </div>
          {loading && <Spinner />}
          {!loading && hasNext && (
            <button className="load-more-btn" onClick={() => setPage(p => p + 1)}>Cargar más</button>
          )}
        </>
      )}
    </div>
  );
}
