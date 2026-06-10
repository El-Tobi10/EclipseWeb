import axios from 'axios';
import type { Anime, Manga, CharacterData, Genre } from '../types';

const BASE_URL = 'https://api.jikan.moe/v4';

const api = axios.create({ baseURL: BASE_URL });

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

async function fetchWithRetry<T>(url: string, params?: object, retries = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await api.get<T>(url, { params });
      return res.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 429 && i < retries - 1) {
        await delay(1500 * (i + 1));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Max retries reached');
}

export const getTopAnime = (page = 1) =>
  fetchWithRetry<{ data: Anime[]; pagination: object }>('/top/anime', { page, limit: 12 });

export const getTopManga = (page = 1) =>
  fetchWithRetry<{ data: Manga[]; pagination: object }>('/top/manga', { page, limit: 12 });

export const getRecentEpisodes = () =>
  fetchWithRetry<{ data: Anime[] }>('/watch/episodes');

export const getAnimeById = (id: number) =>
  fetchWithRetry<{ data: Anime }>(`/anime/${id}/full`);

export const getAnimeCharacters = (id: number) =>
  fetchWithRetry<{ data: { character: { mal_id: number; images: object; name: string }; role: string }[] }>(`/anime/${id}/characters`);

export const getAnimeRecommendations = (id: number) =>
  fetchWithRetry<{ data: unknown[] }>(`/anime/${id}/recommendations`);

export const getRandomAnime = () =>
  fetchWithRetry<{ data: Anime }>('/random/anime');

export const getRandomManga = () =>
  fetchWithRetry<{ data: Manga }>('/random/manga');

export const getMangaById = (id: number) =>
  fetchWithRetry<{ data: Manga }>(`/manga/${id}/full`);

export const getMangaCharacters = (id: number) =>
  fetchWithRetry<{ data: { character: { mal_id: number; images: object; name: string }; role: string }[] }>(`/manga/${id}/characters`);

export const getMangaRecommendations = (id: number) =>
  fetchWithRetry<{ data: unknown[] }>(`/manga/${id}/recommendations`);

export const getCharacterById = (id: number) =>
  fetchWithRetry<{ data: CharacterData }>(`/characters/${id}/full`);

export const searchAnime = (q: string) =>
  fetchWithRetry<{ data: Anime[] }>('/anime', { q, limit: 20 });

export const searchManga = (q: string) =>
  fetchWithRetry<{ data: Manga[] }>('/manga', { q, limit: 20 });

export const searchByGenre = (genreId: number) =>
  fetchWithRetry<{ data: Anime[] }>('/anime', { genres: genreId, limit: 20 });

export const getAnimeGenres = () =>
  fetchWithRetry<{ data: Genre[] }>('/genres/anime');
