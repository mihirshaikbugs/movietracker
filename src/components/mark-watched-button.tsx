"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Eye } from "lucide-react";
import { SignInButton } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import type { MediaType } from "@/types/tmdb";

interface MarkWatchedButtonProps {
  tmdbId: number;
  mediaType: MediaType;
  isSignedIn: boolean;
  initialWatched: boolean;
}

export function MarkWatchedButton({
  tmdbId,
  mediaType,
  isSignedIn,
  initialWatched,
}: MarkWatchedButtonProps) {
  const router = useRouter();
  const [watched, setWatched] = useState(initialWatched);
  const [pending, setPending] = useState(false);

  if (!isSignedIn) {
    return (
      <SignInButton mode="modal">
        <Button variant="outline">
          <Eye />
          Mark Watched
        </Button>
      </SignInButton>
    );
  }

  async function handleClick() {
    setPending(true);
    try {
      const res = await fetch(
        watched ? `/api/watched/${tmdbId}?mediaType=${mediaType}` : "/api/watched",
        {
          method: watched ? "DELETE" : "POST",
          headers: watched ? undefined : { "Content-Type": "application/json" },
          body: watched ? undefined : JSON.stringify({ tmdbId, mediaType }),
        },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to update watched status.");
      }
      setWatched(!watched);
      toast.success(watched ? "Removed from watched." : "Marked as watched.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button variant={watched ? "default" : "outline"} onClick={handleClick} disabled={pending}>
      {watched ? <Check /> : <Eye />}
      {watched ? "Watched" : "Mark Watched"}
    </Button>
  );
}
