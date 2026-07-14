"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface WatchlistFormDialogProps {
  trigger: React.ReactNode;
  existingWatchlist?: { id: string; name: string; isPrivate: boolean };
}

export function WatchlistFormDialog({ trigger, existingWatchlist }: WatchlistFormDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(existingWatchlist?.name ?? "");
  const [isPrivate, setIsPrivate] = useState(existingWatchlist?.isPrivate ?? true);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please give your watchlist a name.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        existingWatchlist ? `/api/watchlists/${existingWatchlist.id}` : "/api/watchlists",
        {
          method: existingWatchlist ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), isPrivate }),
        },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to save watchlist.");
      }

      toast.success(existingWatchlist ? "Watchlist updated." : "Watchlist created.");
      setOpen(false);
      if (!existingWatchlist) setName("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div onClick={() => setOpen(true)}>{trigger}</div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{existingWatchlist ? "Rename watchlist" : "New watchlist"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="watchlist-name">Name</Label>
            <Input
              id="watchlist-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekend Watchlist"
              maxLength={80}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label htmlFor="watchlist-private">Private</Label>
              <p className="text-xs text-muted-foreground">
                Only you can view a private watchlist.
              </p>
            </div>
            <Switch id="watchlist-private" checked={isPrivate} onCheckedChange={setIsPrivate} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : existingWatchlist ? "Save changes" : "Create watchlist"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
