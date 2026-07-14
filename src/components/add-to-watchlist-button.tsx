"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Bookmark, Plus } from "lucide-react";
import { SignInButton } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WatchlistFormDialog } from "@/components/watchlist-form-dialog";
import type { MediaType } from "@/types/tmdb";

interface AddToWatchlistButtonProps {
  tmdbId: number;
  mediaType: MediaType;
  isSignedIn: boolean;
  watchlists: { id: string; name: string; hasMovie: boolean }[];
}

export function AddToWatchlistButton({
  tmdbId,
  mediaType,
  isSignedIn,
  watchlists,
}: AddToWatchlistButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  if (!isSignedIn) {
    return (
      <SignInButton mode="modal">
        <Button variant="secondary">
          <Bookmark />
          Add to Watchlist
        </Button>
      </SignInButton>
    );
  }

  async function toggle(watchlistId: string, hasMovie: boolean) {
    setPending(watchlistId);
    try {
      const res = await fetch(
        hasMovie
          ? `/api/watchlists/${watchlistId}/movie/${tmdbId}?mediaType=${mediaType}`
          : `/api/watchlists/${watchlistId}/movie`,
        {
          method: hasMovie ? "DELETE" : "POST",
          headers: hasMovie ? undefined : { "Content-Type": "application/json" },
          body: hasMovie ? undefined : JSON.stringify({ tmdbId, mediaType }),
        },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to update watchlist.");
      }
      toast.success(hasMovie ? "Removed from watchlist." : "Added to watchlist.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setPending(null);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">
          <Bookmark />
          Add to Watchlist
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Your watchlists</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {watchlists.length === 0 && (
          <p className="px-2 py-1.5 text-sm text-muted-foreground">No watchlists yet.</p>
        )}
        {watchlists.map((wl) => (
          <DropdownMenuCheckboxItem
            key={wl.id}
            checked={wl.hasMovie}
            disabled={pending === wl.id}
            onSelect={(e) => e.preventDefault()}
            onCheckedChange={() => toggle(wl.id, wl.hasMovie)}
          >
            {wl.name}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <WatchlistFormDialog
          trigger={
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              <Plus />
              New watchlist
            </DropdownMenuItem>
          }
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
