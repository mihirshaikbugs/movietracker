import { MovieCard } from "@/components/movie-card";
import { EmptyState } from "@/components/empty-state";
import type { MediaType, TmdbListItem } from "@/types/tmdb";

interface MediaGridProps {
  items: TmdbListItem[];
  mediaType: MediaType;
  emptyMessage?: string;
}

export function MediaGrid({ items, mediaType, emptyMessage }: MediaGridProps) {
  if (items.length === 0) {
    return <EmptyState title="No results" description={emptyMessage ?? "Nothing to show here yet."} />;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((item) => (
        <MovieCard key={`${mediaType}-${item.id}`} item={item} mediaType={item.media_type === "tv" || item.media_type === "movie" ? item.media_type : mediaType} />
      ))}
    </div>
  );
}
