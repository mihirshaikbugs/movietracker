import Image from "next/image";

import { tmdbImage } from "@/lib/tmdb";
import type { TmdbCastMember } from "@/types/tmdb";

export function CastList({ cast }: { cast: TmdbCastMember[] }) {
  if (cast.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold tracking-tight">Cast</h2>
      <div className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pb-2">
        {cast.slice(0, 16).map((member) => {
          const photo = tmdbImage(member.profile_path, "w200");
          return (
            <div key={member.id} className="w-24 flex-none text-center sm:w-28">
              <div className="relative mx-auto mb-2 aspect-square w-full overflow-hidden rounded-full bg-muted">
                {photo ? (
                  <Image src={photo} alt={member.name} fill className="object-cover" sizes="112px" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                    {member.name.slice(0, 1)}
                  </div>
                )}
              </div>
              <p className="line-clamp-1 text-xs font-medium">{member.name}</p>
              <p className="line-clamp-1 text-xs text-muted-foreground">{member.character}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
