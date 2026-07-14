import { notFound } from "next/navigation";
import Link from "next/link";
import { Settings } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { WatchlistCard } from "@/components/watchlist-card";
import { ReviewCard } from "@/components/review-card";
import { EmptyState } from "@/components/empty-state";

interface PublicProfilePageProps {
  params: Promise<{ username: string }>;
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { username } = await params;
  const currentUser = await getCurrentUser();

  const profileUser = await prisma.user.findUnique({ where: { username } });
  if (!profileUser) notFound();

  const isOwner = currentUser?.id === profileUser.id;
  const isAdmin = currentUser?.role === "ADMIN";

  const [watchlists, watchedCount, reviews] = await Promise.all([
    prisma.watchlist.findMany({
      // Only the owner (or an admin) may see private watchlists on this profile.
      where: { ownerId: profileUser.id, ...(isOwner || isAdmin ? {} : { isPrivate: false }) },
      include: { movies: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.watchedMovie.count({ where: { userId: profileUser.id } }),
    prisma.review.findMany({
      where: { authorId: profileUser.id },
      include: { author: { select: { username: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={profileUser.avatarUrl ?? undefined} alt={profileUser.username} />
            <AvatarFallback className="text-lg">
              {profileUser.username.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">@{profileUser.username}</h1>
            <p className="text-sm text-muted-foreground">Joined {formatDate(profileUser.createdAt)}</p>
            {profileUser.bio && <p className="mt-1 max-w-xl text-foreground/90">{profileUser.bio}</p>}
          </div>
        </div>
        {isOwner && (
          <Button variant="outline" asChild>
            <Link href="/settings">
              <Settings />
              Edit Profile
            </Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 sm:max-w-md">
        {isOwner ? (
          <Link href="/watched" className="rounded-lg border p-4 text-center transition-colors hover:border-primary/50">
            <p className="text-2xl font-bold">{watchedCount}</p>
            <p className="text-xs text-muted-foreground">Watched</p>
          </Link>
        ) : (
          <div className="rounded-lg border p-4 text-center">
            <p className="text-2xl font-bold">{watchedCount}</p>
            <p className="text-xs text-muted-foreground">Watched</p>
          </div>
        )}
        <div className="rounded-lg border p-4 text-center">
          <p className="text-2xl font-bold">{reviews.length}</p>
          <p className="text-xs text-muted-foreground">Reviews</p>
        </div>
        <div className="rounded-lg border p-4 text-center">
          <p className="text-2xl font-bold">{watchlists.length}</p>
          <p className="text-xs text-muted-foreground">Watchlists</p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">
          {isOwner || isAdmin ? "Watchlists" : "Public Watchlists"}
        </h2>
        {watchlists.length === 0 ? (
          <EmptyState title="No public watchlists" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {watchlists.map((watchlist) => (
              <WatchlistCard key={watchlist.id} watchlist={watchlist} editable={isOwner} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Reviews</h2>
        {reviews.length === 0 ? (
          <EmptyState title="No reviews written yet" />
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={{ ...review, mediaType: review.mediaType.toLowerCase() }}
                currentUserId={currentUser?.id}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
