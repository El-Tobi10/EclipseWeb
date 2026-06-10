import { useEffect, useState } from 'react';
import { getTopManga } from '../api/jikan';
import type { Manga } from '../types';
import MangaCard from '../components/MangaCard';
import Spinner from '../components/Spinner';
import { useFavorites } from '../hooks/useFavorites';
import './ListPage.css';

export default function MangaList() {
  const [mangas, setMangas] = useState<Manga[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(true);
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    getTopManga(page)
      .then(r => {
        const pag = r.pagination as { has_next_page: boolean };
        setMangas(prev => page === 1 ? r.data : [...prev, ...r.data]);
        setHasNext(pag.has_next_page);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [page]);

  const toggleFav = (manga: Manga) => {
    const fav = { id: manga.mal_id, title: manga.title, imageUrl: manga.images?.jpg?.image_url || '', type: 'manga' as const, score: manga.score };
    if (isFavorite(manga.mal_id, 'manga')) removeFavorite(manga.mal_id, 'manga');
    else addFavorite(fav);
  };

  return (
    <div className="list-page">
      <h1 className="list-title">📚 Mangas Populares</h1>
      {loading && page === 1 ? <Spinner /> : (
        <>
          <div className="cards-grid">
            {mangas.map(m => (
              <MangaCard key={m.mal_id} manga={m} showFavButton isFav={isFavorite(m.mal_id, 'manga')} onFavToggle={() => toggleFav(m)} />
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
