import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMovieDetails, getTvDetails } from "@/lib/tmdb";
import { MovieCard } from "@/components/movie-card";
import { RemoveWatchedButton } from "@/components/remove-watched-button";
import { EmptyState } from "@/components/empty-state";
import type { TmdbListItem } from "@/types/tmdb";

// Always scoped to the signed-in session - there is no route param here, so
// there is no id to tamper with to view someone else's watched history.
export default async function WatchedPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const watched = await prisma.watchedMovie.findMany({
    where: { userId: user.id },
    orderBy: { watchedAt: "desc" },
  });

  const items = await Promise.all(
    watched.map(async (entry) => {
      try {
        const details =
          entry.mediaType === "MOVIE"
            ? await getMovieDetails(String(entry.tmdbId))
            : await getTvDetails(String(entry.tmdbId));

        const item: TmdbListItem = {
          id: entry.tmdbId,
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

        return { item, mediaType: entry.mediaType.toLowerCase() as "movie" | "tv" };
      } catch {
        return null;
      }
    }),
  );

  const validItems = items.filter((i): i is NonNullable<typeof i> => i !== null);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Watched</h1>
        <p className="text-muted-foreground">
          {validItems.length} title{validItems.length === 1 ? "" : "s"} you&apos;ve marked as watched.
        </p>
      </div>

      {validItems.length === 0 ? (
        <EmptyState
          title="Nothing marked as watched yet"
          description="Mark titles as watched from any movie or show page to track them here."
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {validItems.map(({ item, mediaType }) => (
            <div key={`${mediaType}-${item.id}`} className="group relative">
              <MovieCard item={item} mediaType={mediaType} />
              <RemoveWatchedButton tmdbId={item.id} mediaType={mediaType} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
