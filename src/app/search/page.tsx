import Link from "next/link";
import { Suspense } from "react";

import { discoverByGenre, getGenres, getPopularMovies, getPopularTv, searchMulti } from "@/lib/tmdb";
import { MediaGrid } from "@/components/media-grid";
import { MediaGridSkeleton } from "@/components/media-skeleton";
import { GenreFilter } from "@/components/genre-filter";
import { cn } from "@/lib/utils";
import type { MediaType, TmdbListItem } from "@/types/tmdb";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; type?: string; genre?: string }>;
}

async function Results({ q, type, genre }: { q?: string; type: MediaType; genre?: string }) {
  let results: TmdbListItem[];
  try {
    const data = q
      ? await searchMulti(q)
      : genre
        ? await discoverByGenre(type, genre)
        : type === "movie"
          ? await getPopularMovies()
          : await getPopularTv();
    results = q ? data.results.filter((r) => r.media_type === type) : data.results;
  } catch (error) {
    console.error(error);
    results = [];
  }

  return (
    <MediaGrid
      items={results}
      mediaType={type}
      emptyMessage={q ? `No ${type === "movie" ? "movies" : "TV shows"} matched "${q}".` : "No titles found."}
    />
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const q = params.q?.trim();
  const type: MediaType = params.type === "tv" ? "tv" : "movie";
  const genres = await getGenres(type).catch(() => ({ genres: [] }));

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          {q ? `Search results for "${q}"` : "Discover"}
        </h1>
        <p className="text-muted-foreground">
          {q ? "Movies and TV shows matching your search." : "Browse popular titles by type and genre."}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {(["movie", "tv"] as const).map((t) => (
            <Link
              key={t}
              href={{ pathname: "/search", query: { ...(q ? { q } : {}), type: t } }}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                type === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {t === "movie" ? "Movies" : "TV Shows"}
            </Link>
          ))}
        </div>
        {!q && <GenreFilter genres={genres.genres} />}
      </div>

      <Suspense key={`${q}-${type}-${params.genre}`} fallback={<MediaGridSkeleton />}>
        <Results q={q} type={type} genre={params.genre} />
      </Suspense>
    </div>
  );
}
