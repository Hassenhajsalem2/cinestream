import axios from 'axios';
import { Movie, TMDBResponse, SeasonDetails } from '../types';

// Public TMDB API key (demo) - users should replace with their own
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || '4e44d9029b1270a757cddc766a1bcb63';
const BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

const tmdbClient = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
    language: 'en-US',
  },
  timeout: 10000,
});

// Simple in-memory cache
const cache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function cachedRequest<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const cacheKey = url + JSON.stringify(params || {});
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }
  const response = await tmdbClient.get<T>(url, { params });
  cache.set(cacheKey, { data: response.data, timestamp: Date.now() });
  return response.data;
}

export const tmdb = {
  // Trending
  getTrending: (mediaType: 'all' | 'movie' | 'tv' = 'all', timeWindow: 'day' | 'week' = 'week') =>
    cachedRequest<TMDBResponse<Movie>>(`/trending/${mediaType}/${timeWindow}`),

  // Movies
  getPopularMovies: (page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/movie/popular', { page }),

  getTopRatedMovies: (page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/movie/top_rated', { page }),

  getNowPlayingMovies: (page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/movie/now_playing', { page }),

  getUpcomingMovies: (page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/movie/upcoming', { page }),

  getMovieDetails: (id: number) =>
    cachedRequest<Movie>(`/movie/${id}`, {
      append_to_response: 'credits,videos,similar,recommendations,external_ids',
    }),

  getMoviesByGenre: (genreId: number, page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/discover/movie', {
      with_genres: genreId,
      page,
      sort_by: 'popularity.desc',
    }),

  discoverMovies: (params: Record<string, unknown>) =>
    cachedRequest<TMDBResponse<Movie>>('/discover/movie', params),

  // TV Shows
  getPopularTV: (page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/tv/popular', { page }),

  getTopRatedTV: (page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/tv/top_rated', { page }),

  getAiringTodayTV: (page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/tv/airing_today', { page }),

  getOnAirTV: (page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/tv/on_the_air', { page }),

  getTVDetails: (id: number) =>
    cachedRequest<Movie>(`/tv/${id}`, {
      append_to_response: 'credits,videos,similar,recommendations,external_ids',
    }),

  getSeasonDetails: (tvId: number, seasonNumber: number) =>
    cachedRequest<SeasonDetails>(`/tv/${tvId}/season/${seasonNumber}`),

  getTVByGenre: (genreId: number, page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/discover/tv', {
      with_genres: genreId,
      page,
      sort_by: 'popularity.desc',
    }),

  discoverTV: (params: Record<string, unknown>) =>
    cachedRequest<TMDBResponse<Movie>>('/discover/tv', params),

  // Search
  searchMulti: (query: string, page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/search/multi', { query, page }),

  searchMovies: (query: string, page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/search/movie', { query, page }),

  searchTV: (query: string, page = 1) =>
    cachedRequest<TMDBResponse<Movie>>('/search/tv', { query, page }),

  // Genres
  getMovieGenres: () =>
    cachedRequest<{ genres: { id: number; name: string }[] }>('/genre/movie/list'),

  getTVGenres: () =>
    cachedRequest<{ genres: { id: number; name: string }[] }>('/genre/tv/list'),
};

export function getImageUrl(path: string | null, size: string = 'w500'): string {
  if (!path) return 'https://via.placeholder.com/500x750/1a1a2e/e94560?text=No+Image';
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export function getBackdropUrl(path: string | null, size: string = 'w1280'): string {
  if (!path) return 'https://via.placeholder.com/1280x720/1a1a2e/e94560?text=No+Backdrop';
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export function getVidAPIMovieUrl(imdbId: string | undefined, tmdbId: number): string {
  const id = imdbId || `tt${String(tmdbId).padStart(7, '0')}`;
  return `https://vaplayer.ru/embed/movie/${id}`;
}

export function getVidAPITVUrl(
  imdbId: string | undefined,
  tmdbId: number,
  season = 1,
  episode = 1
): string {
  const id = imdbId || tmdbId;
  return `https://vaplayer.ru/embed/tv/${id}/${season}/${episode}`;
}

export function formatRuntime(minutes: number): string {
  if (!minutes) return 'N/A';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).getFullYear().toString();
}

export function formatRating(rating: number): string {
  return rating ? rating.toFixed(1) : 'N/A';
}
