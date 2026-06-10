import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTopAnime, getTopManga, getRandomAnime, getRandomManga } from '../api/jikan';
import type { Anime, Manga } from '../types';
import AnimeCard from '../components/AnimeCard';
import MangaCard from '../components/MangaCard';
import SectionTitle from '../components/SectionTitle';
import Spinner from '../components/Spinner';
import { useFavorites } from '../hooks/useFavorites';
import './Home.css';

export default function Home() {
  const [topAnime, setTopAnime] = useState<Anime[]>([]);
  const [topManga, setTopManga] = useState<Manga[]>([]);
  const [loadingAnime, setLoadingAnime] = useState(true);
  const [loadingManga, setLoadingManga] = useState(true);
  const [randomLoading, setRandomLoading] = useState(false);
  const navigate = useNavigate();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    getTopAnime(1).then(r => { setTopAnime(r.data.slice(0, 8)); setLoadingAnime(false); }).catch(() => setLoadingAnime(false));
    setTimeout(() => {
      getTopManga(1).then(r => { setTopManga(r.data.slice(0, 8)); setLoadingManga(false); }).catch(() => setLoadingManga(false));
    }, 500);
  }, []);

  const handleRandomAnime = async () => {
    setRandomLoading(true);
    try {
      const r = await getRandomAnime();
      navigate(`/anime/${r.data.mal_id}`);
    } finally {
      setRandomLoading(false);
    }
  };

  const handleRandomManga = async () => {
    setRandomLoading(true);
    try {
      const r = await getRandomManga();
      navigate(`/manga/${r.data.mal_id}`);
    } finally {
      setRandomLoading(false);
    }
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

  return (
    <div className="home-page">
      <div className="hero">
        <div className="hero-content">
          <h1 className="hero-title">🌒 Eclipse</h1>
          <p className="hero-subtitle">Tu universo otaku. Anime, manga, personajes y más.</p>
          <div className="hero-buttons">
            <button className="btn-random" onClick={handleRandomAnime} disabled={randomLoading}>
              {randomLoading ? '...' : '🎲 Random Anime'}
            </button>
            <button className="btn-random btn-random-manga" onClick={handleRandomManga} disabled={randomLoading}>
              {randomLoading ? '...' : '🎲 Random Manga'}
            </button>
          </div>
        </div>
      </div>

      <div className="home-content">
        <SectionTitle>🔥 Animes Populares</SectionTitle>
        {loadingAnime ? <Spinner /> : (
          <div className="cards-grid">
            {topAnime.map(a => (
              <AnimeCard key={a.mal_id} anime={a} showFavButton isFav={isFavorite(a.mal_id, 'anime')} onFavToggle={() => toggleAnimeFav(a)} />
            ))}
          </div>
        )}
        <button className="btn-more" onClick={() => navigate('/animes')}>Ver más animes →</button>

        <SectionTitle>📚 Mangas Populares</SectionTitle>
        {loadingManga ? <Spinner /> : (
          <div className="cards-grid">
            {topManga.map(m => (
              <MangaCard key={m.mal_id} manga={m} showFavButton isFav={isFavorite(m.mal_id, 'manga')} onFavToggle={() => toggleMangaFav(m)} />
            ))}
          </div>
        )}
        <button className="btn-more" onClick={() => navigate('/mangas')}>Ver más mangas →</button>
      </div>
    </div>
  );
}
