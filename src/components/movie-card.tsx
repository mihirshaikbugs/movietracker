import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

import { tmdbImage } from "@/lib/tmdb";
import { formatYear } from "@/lib/utils";
import type { MediaType, TmdbListItem } from "@/types/tmdb";

interface MovieCardProps {
  item: TmdbListItem;
  mediaType: MediaType;
}

export function MovieCard({ item, mediaType }: MovieCardProps) {
  const title = item.title ?? item.name ?? "Untitled";
  const year = formatYear(item.release_date ?? item.first_air_date);
  const poster = tmdbImage(item.poster_path, "w342");

  return (
    <Link
      href={`/${mediaType}/${item.id}`}
      className="group relative flex w-full flex-col overflow-hidden rounded-lg border border-border/50 bg-card transition-transform duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-black/40"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
        {poster ? (
          <Image
            src={poster}
            alt={title}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 16vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
            {title}
          </div>
        )}
        <div className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded-full bg-black/70 px-1.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          {item.vote_average > 0 ? item.vote_average.toFixed(1) : "–"}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-0.5 p-2.5">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{year}</p>
      </div>
    </Link>
  );
}
