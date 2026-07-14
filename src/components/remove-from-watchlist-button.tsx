"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { MediaType } from "@/types/tmdb";

interface RemoveFromWatchlistButtonProps {
  watchlistId: string;
  tmdbId: number;
  mediaType: MediaType;
}

export function RemoveFromWatchlistButton({
  watchlistId,
  tmdbId,
  mediaType,
}: RemoveFromWatchlistButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      const res = await fetch(
        `/api/watchlists/${watchlistId}/movie/${tmdbId}?mediaType=${mediaType}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to remove title.");
      }
      toast.success("Removed from watchlist.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      variant="secondary"
      size="icon"
      className="absolute right-1.5 top-1.5 h-7 w-7 opacity-0 shadow transition-opacity group-hover:opacity-100"
      disabled={pending}
      onClick={(e) => {
        e.preventDefault();
        handleClick();
      }}
    >
      <X className="h-3.5 w-3.5" />
    </Button>
  );
}
