import Image from "next/image";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";

import { getTvDetails, tmdbImage } from "@/lib/tmdb";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRuntime, formatYear } from "@/lib/utils";
import { CastList } from "@/components/cast-list";
import { SectionRow } from "@/components/section-row";
import { AddToWatchlistButton } from "@/components/add-to-watchlist-button";
import { MarkWatchedButton } from "@/components/mark-watched-button";
import { ReviewFormDialog } from "@/components/review-form-dialog";
import { ReviewCard } from "@/components/review-card";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SignInButton } from "@clerk/nextjs";

interface TvPageProps {
  params: Promise<{ id: string }>;
}

export default async function TvPage({ params }: TvPageProps) {
  const { id } = await params;
  const tmdbId = Number(id);
  if (Number.isNaN(tmdbId)) notFound();

  const [show, user] = await Promise.all([
    getTvDetails(id).catch(() => null),
    getCurrentUser(),
  ]);

  if (!show) notFound();

  const [reviews, watchlists, watchedEntry] = await Promise.all([
    prisma.review.findMany({
      where: { tmdbId, mediaType: "TV" },
      include: { author: { select: { username: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
    }),
    user
      ? prisma.watchlist.findMany({
          where: { ownerId: user.id },
          include: { movies: { where: { tmdbId, mediaType: "TV" } } },
        })
      : Promise.resolve([]),
    user
      ? prisma.watchedMovie.findUnique({
          where: { userId_tmdbId_mediaType: { userId: user.id, tmdbId, mediaType: "TV" } },
        })
      : Promise.resolve(null),
  ]);

  const userReview = user ? reviews.find((r) => r.authorId === user.id) : undefined;
  const backdrop = tmdbImage(show.backdrop_path, "original");
  const poster = tmdbImage(show.poster_path, "w500");

  return (
    <div className="space-y-10">
      <div className="relative -mx-6 -mt-8 overflow-hidden rounded-b-2xl">
        {backdrop && (
          <div className="absolute inset-0">
            <Image src={backdrop} alt="" fill priority className="object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/20" />
          </div>
        )}
        <div className="relative flex flex-col gap-6 px-6 pb-8 pt-16 sm:flex-row">
          {poster && (
            <Image
              src={poster}
              alt={show.name}
              width={220}
              height={330}
              className="hidden w-48 flex-none rounded-xl shadow-2xl sm:block"
            />
          )}
          <div className="flex flex-1 flex-col justify-end gap-3">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{show.name}</h1>
            {show.tagline && <p className="italic text-muted-foreground">{show.tagline}</p>}
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {show.vote_average.toFixed(1)}
              </span>
              <span>({show.vote_count.toLocaleString()} votes)</span>
              <span>•</span>
              <span>{formatYear(show.first_air_date)}</span>
              <span>•</span>
              <span>
                {show.number_of_seasons} season{show.number_of_seasons === 1 ? "" : "s"}
              </span>
              {show.episode_run_time[0] && (
                <>
                  <span>•</span>
                  <span>{formatRuntime(show.episode_run_time[0])}</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {show.genres.map((genre) => (
                <Badge key={genre.id} variant="secondary">
                  {genre.name}
                </Badge>
              ))}
            </div>
            <p className="max-w-3xl text-foreground/90">{show.overview}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <AddToWatchlistButton
                tmdbId={tmdbId}
                mediaType="tv"
                isSignedIn={Boolean(user)}
                watchlists={watchlists.map((wl) => ({
                  id: wl.id,
                  name: wl.name,
                  hasMovie: wl.movies.length > 0,
                }))}
              />
              <MarkWatchedButton
                tmdbId={tmdbId}
                mediaType="tv"
                isSignedIn={Boolean(user)}
                initialWatched={Boolean(watchedEntry)}
              />
              {user && !userReview && (
                <ReviewFormDialog
                  tmdbId={tmdbId}
                  mediaType="tv"
                  trigger={<Button variant="outline">Write Review</Button>}
                />
              )}
              {!user && (
                <SignInButton mode="modal">
                  <Button variant="outline">Write Review</Button>
                </SignInButton>
              )}
            </div>
          </div>
        </div>
      </div>

      {show.credits && <CastList cast={show.credits.cast} />}

      {show.recommendations && show.recommendations.results.length > 0 && (
        <SectionRow title="Recommended" items={show.recommendations.results} mediaType="tv" />
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Community Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <EmptyState title="No reviews yet" description="Be the first to share your thoughts on this title." />
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={{ ...review, mediaType: "tv" }}
                currentUserId={user?.id}
                isAdmin={user?.role === "ADMIN"}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
