import type { Review, User, Watchlist, WatchlistMovie, WatchedMovie } from "@prisma/client";

export type PublicUser = Pick<User, "id" | "username" | "bio" | "avatarUrl" | "createdAt">;

export type ReviewWithAuthor = Review & {
  author: PublicUser;
};

export type WatchlistWithMovies = Watchlist & {
  movies: WatchlistMovie[];
};

export type { User, Watchlist, WatchlistMovie, WatchedMovie, Review };
