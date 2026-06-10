import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchAnime, searchManga, searchByGenre, getAnimeGenres } from '../api/jikan';
import type { Anime, Manga, Genre } from '../types';
import AnimeCard from '../components/AnimeCard';
import MangaCard from '../components/MangaCard';
import Spinner from '../components/Spinner';
import { useFavorites } from '../hooks/useFavorites';
import './Search.css';

type Tab = 'anime' | 'manga';

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [activeTab, setActiveTab] = useState<Tab>('anime');
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [mangas, setMangas] = useState<Manga[]>([]);
  const [loading, setLoading] = useState(false);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    getAnimeGenres().then(r => setGenres(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (initialQ) doSearch(initialQ);
  }, []);

  const doSearch = async (q: string) => {
    setLoading(true);
    setSelectedGenre(null);
    setSearchParams(q ? { q } : {});
    try {
      const [a, m] = await Promise.all([searchAnime(q), searchManga(q)]);
      setAnimes(a.data);
      setMangas(m.data);
    } catch {
      setAnimes([]);
      setMangas([]);
    }
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) doSearch(query.trim());
  };

  const handleGenre = async (genreId: number) => {
    setSelectedGenre(genreId);
    setLoading(true);
    try {
      const r = await searchByGenre(genreId);
      setAnimes(r.data);
      setMangas([]);
      setActiveTab('anime');
    } catch {
      setAnimes([]);
    }
    setLoading(false);
  };

  const toggleAnimeFav = (anime: Anime) => {
    const fav = { id: anime.mal_id, title: anime.title, imageUrl: anime.images?.jpg?.image_url || '', type: 'anime' as const, score: anime.score };
    if (isFavorite(anime.mal_id, 'anime')) removeFavorite(anime.mal_id, 'anime');
    else addFavorite(fav);
  };

  const toggleMangaFav = (manga: Manga) => {
    const fav = { id: manga.mal_id, title: manga.title, imageUrl: manga.images?.jpg?.image_url || '', type: 'manga' as const, score: manga.score };
    if (isFavorite(manga.mal_id, 'manga')) removeFavorite(manga.mal_id, 'manga');
    else addFavorite(fav);
  };

  const results = activeTab === 'anime' ? animes : mangas;

  return (
    <div className="search-page">
      <h1 className="search-heading">🔍 Buscar</h1>

      <form onSubmit={handleSubmit} className="search-form">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar anime o manga..."
          className="search-main-input"
        />
        <button type="submit" className="search-submit-btn">Buscar</button>
      </form>

      {genres.length > 0 && (
        <div className="genre-filter">
          <p className="genre-label">Filtrar por género:</p>
          <div className="genre-chips">
            {genres.slice(0, 24).map(g => (
              <button
                key={g.mal_id}
                className={`genre-chip ${selectedGenre === g.mal_id ? 'active' : ''}`}
                onClick={() => handleGenre(g.mal_id)}
              >{g.name}</button>
            ))}
          </div>
        </div>
      )}

      {loading ? <Spinner /> : (
        <>
          {(animes.length > 0 || mangas.length > 0) && (
            <div className="search-tabs">
              <button className={`tab ${activeTab === 'anime' ? 'active' : ''}`} onClick={() => setActiveTab('anime')}>
                Anime ({animes.length})
              </button>
              <button className={`tab ${activeTab === 'manga' ? 'active' : ''}`} onClick={() => setActiveTab('manga')}>
                Manga ({mangas.length})
              </button>
            </div>
          )}

          {results.length > 0 ? (
            <div className="cards-grid">
              {activeTab === 'anime'
                ? animes.map(a => <AnimeCard key={a.mal_id} anime={a} showFavButton isFav={isFavorite(a.mal_id, 'anime')} onFavToggle={() => toggleAnimeFav(a)} />)
                : mangas.map(m => <MangaCard key={m.mal_id} manga={m} showFavButton isFav={isFavorite(m.mal_id, 'manga')} onFavToggle={() => toggleMangaFav(m)} />)
              }
            </div>
          ) : (
            !loading && (animes.length === 0 && mangas.length === 0) && initialQ && (
              <p className="no-results">No se encontraron resultados para "{initialQ}"</p>
            )
          )}
        </>
      )}
    </div>
  );
}
