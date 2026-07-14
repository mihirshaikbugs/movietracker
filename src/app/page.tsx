import { Suspense } from "react";

import { getTrendingMovies, getPopularMovies, getPopularTv } from "@/lib/tmdb";
import { SectionRow } from "@/components/section-row";
import { SectionRowSkeleton } from "@/components/media-skeleton";
import type { TmdbListResponse } from "@/types/tmdb";

// TMDB outages/misconfiguration shouldn't crash the whole page - each section
// degrades to an empty row instead of throwing past its Suspense boundary.
async function safeFetch(fetcher: () => Promise<TmdbListResponse>): Promise<TmdbListResponse> {
  try {
    return await fetcher();
  } catch (error) {
    console.error(error);
    return { page: 1, results: [], total_pages: 0, total_results: 0 };
  }
}

async function TrendingSection() {
  const data = await safeFetch(() => getTrendingMovies("week"));
  return <SectionRow title="Trending This Week" items={data.results} mediaType="movie" seeAllHref="/search?type=movie" />;
}

async function PopularMoviesSection() {
  const data = await safeFetch(() => getPopularMovies());
  return <SectionRow title="Popular Movies" items={data.results} mediaType="movie" seeAllHref="/search?type=movie" />;
}

async function PopularTvSection() {
  const data = await safeFetch(() => getPopularTv());
  return <SectionRow title="Popular TV Shows" items={data.results} mediaType="tv" seeAllHref="/search?type=tv" />;
}

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground">
          Discover what to watch next, track what you&apos;ve seen, and share your reviews.
        </p>
      </section>

      <Suspense fallback={<SectionRowSkeleton />}>
        <TrendingSection />
      </Suspense>
      <Suspense fallback={<SectionRowSkeleton />}>
        <PopularMoviesSection />
      </Suspense>
      <Suspense fallback={<SectionRowSkeleton />}>
        <PopularTvSection />
      </Suspense>
    </div>
  );
}
