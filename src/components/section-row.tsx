import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { MovieCard } from "@/components/movie-card";
import type { MediaType, TmdbListItem } from "@/types/tmdb";

interface SectionRowProps {
  title: string;
  items: TmdbListItem[];
  mediaType: MediaType;
  seeAllHref?: string;
}

export function SectionRow({ title, items, mediaType, seeAllHref }: SectionRowProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {seeAllHref && (
          <Link
            href={seeAllHref}
            className="flex items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            See all
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      <div className="scrollbar-none -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
        {items.map((item) => (
          <div key={`${mediaType}-${item.id}`} className="w-36 flex-none snap-start sm:w-44">
            <MovieCard item={item} mediaType={mediaType} />
          </div>
        ))}
      </div>
    </section>
  );
}
