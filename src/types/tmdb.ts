export interface TmdbGenre {
  id: number;
  name: string;
}

/** Common shape between movie and TV results returned by list/search endpoints. */
export interface TmdbListItem {
  id: number;
  media_type?: "movie" | "tv" | "person";
  title?: string; // movie
  name?: string; // tv
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string; // movie
  first_air_date?: string; // tv
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
}

export interface TmdbListResponse {
  page: number;
  results: TmdbListItem[];
  total_pages: number;
  total_results: number;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface TmdbCredits {
  cast: TmdbCastMember[];
}

export interface TmdbMovieDetails {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number | null;
  vote_average: number;
  vote_count: number;
  tagline: string;
  genres: TmdbGenre[];
  credits?: TmdbCredits;
  recommendations?: TmdbListResponse;
}

export interface TmdbTvDetails {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  vote_average: number;
  vote_count: number;
  tagline: string;
  genres: TmdbGenre[];
  credits?: TmdbCredits;
  recommendations?: TmdbListResponse;
}

export type MediaType = "movie" | "tv";
