"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TmdbGenre } from "@/types/tmdb";

interface GenreFilterProps {
  genres: TmdbGenre[];
}

export function GenreFilter({ genres }: GenreFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentGenre = searchParams.get("genre") ?? "all";

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete("genre");
    } else {
      params.set("genre", value);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <Select value={currentGenre} onValueChange={handleChange}>
      <SelectTrigger className="w-full sm:w-48">
        <SelectValue placeholder="All genres" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All genres</SelectItem>
        {genres.map((genre) => (
          <SelectItem key={genre.id} value={String(genre.id)}>
            {genre.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
