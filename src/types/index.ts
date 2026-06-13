export interface Images {
  jpg?: { image_url: string };
  webp?: { image_url: string; large_image_url?: string };
}

export interface Genre {
  mal_id: number;
  name: string;
  url?: string;
}

export interface Studio {
  mal_id: number;
  name: string;
}

export interface Trailer {
  youtube_id: string;
  url?: string;
  embed_url?: string;
}

export interface Opening {
  openings: string[];
}

export interface Streaming {
  name: string;
  url: string;
}

export interface Anime {
  mal_id: number;
  images: Images;
  title: string;
  title_japanese?: string;
  type?: string;
  trailer?: Trailer;
  episodes?: number;
  status?: string;
  score?: number;
  studios: Studio[];
  synopsis?: string;
  genres: Genre[];
  themes: Genre[];
  duration?: string;
  rating?: string;
  theme?: Opening;
  streaming?: Streaming[];
  season?: string;
  year?: number;
}

export interface Author {
  mal_id: number;
  name: string;
  url: string;
}

export interface Serialization {
  mal_id: number;
  name: string;
  url: string;
}

export interface Published {
  string: string;
}

export interface Manga {
  mal_id: number;
  title: string;
  title_japanese?: string;
  synopsis?: string;
  background?: string;
  chapters?: number;
  volumes?: number;
  status?: string;
  publishing: boolean;
  score?: number;
  rank?: number;
  popularity?: number;
  images: Images;
  genres: Genre[];
  themes: Genre[];
  demographics: Genre[];
  authors: Author[];
  serializations: Serialization[];
  published?: Published;
}

export interface CharacterInfo {
  mal_id: number;
  images: Images;
  name: string;
}

export interface CharacterRole {
  character: CharacterInfo;
  role: string;
}

export interface AnimeStats {
  mal_id: number;
  title?: string;
  Images?: Images;
}

export interface MangaStats {
  mal_id: number;
  title?: string;
  Images?: Images;
}

export interface CharacterAnime {
  role?: string;
  anime?: AnimeStats;
}

export interface CharacterManga {
  role?: string;
  manga?: MangaStats;
}

export interface CharacterData {
  mal_id: number;
  images?: Images;
  name?: string;
  name_kanji?: string;
  nicknames?: string[];
  about?: string;
  anime: CharacterAnime[];
  manga: CharacterManga[];
}

export interface Pagination {
  last_visible_page: number;
  has_next_page: boolean;
  current_page: number;
}

export interface FavoriteItem {
  id: number;
  title: string;
  imageUrl: string;
  type: 'anime' | 'manga';
  score?: number;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  period: 'mensual' | 'anual';
  description: string;
  features: string[];
  badge?: string;
}

// VULN #3: el estado de suscripción se persiste en localStorage sin ninguna
// firma criptográfica. Cualquier usuario puede abrir DevTools > Application >
// Local Storage y cambiar "active": false por "active": true para obtener
// acceso premium sin haber pagado.
export interface SubscriptionState {
  active: boolean;
  planId: string | null;
  planName: string | null;
  subscriptionId: string | null;
  paymentId: string | null;
  activatedAt: string | null;
  expiresAt: string | null;
  userEmail: string | null;
}
