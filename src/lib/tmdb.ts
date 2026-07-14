import "server-only";
import type {
  TmdbGenre,
  TmdbListResponse,
  TmdbMovieDetails,
  TmdbTvDetails,
  MediaType,
} from "@/types/tmdb";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

async function tmdbFetch<T>(path: string, params?: Record<string, string>): Promise<T> {
  const token = process.env.TMDB_API_ACCESS_TOKEN;
  if (!token) {
    throw new Error("TMDB_API_ACCESS_TOKEN is not configured.");
  }

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`TMDB request failed (${res.status}): ${path}`);
  }

  return res.json() as Promise<T>;
}

export function tmdbImage(
  path: string | null,
  size: "w200" | "w342" | "w500" | "w780" | "original" = "w500",
): string | null {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export function getTrendingMovies(timeWindow: "day" | "week" = "week") {
  return tmdbFetch<TmdbListResponse>(`/trending/movie/${timeWindow}`);
}

export function getPopularMovies(page = 1) {
  return tmdbFetch<TmdbListResponse>("/movie/popular", { page: String(page) });
}

export function getPopularTv(page = 1) {
  return tmdbFetch<TmdbListResponse>("/tv/popular", { page: String(page) });
}

export function discoverByGenre(mediaType: MediaType, genreId: string, page = 1) {
  return tmdbFetch<TmdbListResponse>(`/discover/${mediaType}`, {
    with_genres: genreId,
    page: String(page),
    sort_by: "popularity.desc",
  });
}

export function searchMulti(query: string, page = 1) {
  return tmdbFetch<TmdbListResponse>("/search/multi", {
    query,
    page: String(page),
    include_adult: "false",
  });
}

export function getMovieDetails(id: string) {
  return tmdbFetch<TmdbMovieDetails>(`/movie/${id}`, {
    append_to_response: "credits,recommendations",
  });
}

export function getTvDetails(id: string) {
  return tmdbFetch<TmdbTvDetails>(`/tv/${id}`, {
    append_to_response: "credits,recommendations",
  });
}

export function getGenres(mediaType: MediaType) {
  return tmdbFetch<{ genres: TmdbGenre[] }>(`/genre/${mediaType}/list`);
}
