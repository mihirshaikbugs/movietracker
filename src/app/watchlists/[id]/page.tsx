import { notFound } from "next/navigation";
import { Globe, Lock } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMovieDetails, getTvDetails } from "@/lib/tmdb";
import { MovieCard } from "@/components/movie-card";
import { RemoveFromWatchlistButton } from "@/components/remove-from-watchlist-button";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import type { TmdbListItem } from "@/types/tmdb";

interface WatchlistDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function WatchlistDetailPage({ params }: WatchlistDetailPageProps) {
  const { id } = await params;
  const user = await getCurrentUser();

  const watchlist = await prisma.watchlist.findUnique({
    where: { id },
    include: { movies: true, owner: { select: { id: true, username: true } } },
  });

  if (!watchlist) notFound();

  const isOwner = user?.id === watchlist.ownerId;
  const isAdmin = user?.role === "ADMIN";

  // Private watchlists are invisible to everyone except their owner or an
  // admin - return the same 404 a nonexistent list would give, so guessing
  // ids can't be used to distinguish "private" from "doesn't exist".
  if (watchlist.isPrivate && !isOwner && !isAdmin) {
    notFound();
  }

  const items = await Promise.all(
    watchlist.movies.map(async (movie) => {
      try {
        const details =
          movie.mediaType === "MOVIE"
            ? await getMovieDetails(String(movie.tmdbId))
            : await getTvDetails(String(movie.tmdbId));

        const item: TmdbListItem = {
          id: movie.tmdbId,
          overview: details.overview,
          poster_path: details.poster_path,
          backdrop_path: details.backdrop_path,
          vote_average: details.vote_average,
          vote_count: details.vote_count,
          title: "title" in details ? details.title : undefined,
          name: "name" in details ? details.name : undefined,
          release_date: "release_date" in details ? details.release_date : undefined,
          first_air_date: "first_air_date" in details ? details.first_air_date : undefined,
        };

        return { item, mediaType: movie.mediaType.toLowerCase() as "movie" | "tv" };
      } catch {
        return null;
      }
    }),
  );

  const validItems = items.filter((i): i is NonNullable<typeof i> => i !== null);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">{watchlist.name}</h1>
          <Badge variant="secondary" className="flex items-center gap-1">
            {watchlist.isPrivate ? <Lock className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
            {watchlist.isPrivate ? "Private" : "Public"}
          </Badge>
        </div>
        <p className="text-muted-foreground">
          By @{watchlist.owner.username} • {validItems.length} title
          {validItems.length === 1 ? "" : "s"}
        </p>
      </div>

      {validItems.length === 0 ? (
        <EmptyState title="This watchlist is empty" description="Add titles from any movie or show page." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {validItems.map(({ item, mediaType }) => (
            <div key={`${mediaType}-${item.id}`} className="group relative">
              <MovieCard item={item} mediaType={mediaType} />
              {isOwner && (
                <RemoveFromWatchlistButton watchlistId={watchlist.id} tmdbId={item.id} mediaType={mediaType} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
