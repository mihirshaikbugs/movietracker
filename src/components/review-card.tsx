"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Star, Pencil, Trash2, ShieldAlert } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ReviewFormDialog } from "@/components/review-form-dialog";
import { formatDate } from "@/lib/utils";
import type { MediaType } from "@/types/tmdb";

interface ReviewCardProps {
  review: {
    id: string;
    rating: number;
    review: string;
    createdAt: string | Date;
    tmdbId: number;
    mediaType: string;
    author: { username: string; avatarUrl: string | null };
    authorId: string;
  };
  currentUserId?: string;
  isAdmin?: boolean;
}

export function ReviewCard({ review, currentUserId, isAdmin }: ReviewCardProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const isOwner = currentUserId === review.authorId;

  async function handleDelete(asAdmin: boolean) {
    setDeleting(true);
    try {
      const res = await fetch(
        asAdmin ? `/api/admin/reviews/${review.id}` : `/api/reviews/${review.id}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to delete review.");
      }
      toast.success("Review deleted.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex gap-3 rounded-lg border border-border/60 bg-card p-4">
      <Avatar className="h-9 w-9">
        <AvatarImage src={review.author.avatarUrl ?? undefined} alt={review.author.username} />
        <AvatarFallback>{review.author.username.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-medium">@{review.author.username}</span>
            <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {review.rating}/10
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
            {isOwner && (
              <ReviewFormDialog
                tmdbId={review.tmdbId}
                mediaType={review.mediaType as MediaType}
                existingReview={{ id: review.id, rating: review.rating, review: review.review }}
                trigger={
                  <Button variant="ghost" size="icon" className="h-7 w-7">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                }
              />
            )}
            {(isOwner || isAdmin) && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive">
                    {isAdmin && !isOwner ? (
                      <ShieldAlert className="h-3.5 w-3.5" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this review?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone.
                      {isAdmin && !isOwner ? " You are deleting this as an admin." : ""}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      disabled={deleting}
                      onClick={() => handleDelete(isAdmin === true && !isOwner)}
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
        <p className="whitespace-pre-line text-sm text-foreground/90">{review.review}</p>
      </div>
    </div>
  );
}
