import Image from "next/image";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";

import { getMovieDetails, tmdbImage } from "@/lib/tmdb";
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

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params;
  const tmdbId = Number(id);
  if (Number.isNaN(tmdbId)) notFound();

  const [movie, user] = await Promise.all([
    getMovieDetails(id).catch(() => null),
    getCurrentUser(),
  ]);

  if (!movie) notFound();

  const [reviews, watchlists, watchedEntry] = await Promise.all([
    prisma.review.findMany({
      where: { tmdbId, mediaType: "MOVIE" },
      include: { author: { select: { username: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
    }),
    user
      ? prisma.watchlist.findMany({
          where: { ownerId: user.id },
          include: { movies: { where: { tmdbId, mediaType: "MOVIE" } } },
        })
      : Promise.resolve([]),
    user
      ? prisma.watchedMovie.findUnique({
          where: { userId_tmdbId_mediaType: { userId: user.id, tmdbId, mediaType: "MOVIE" } },
        })
      : Promise.resolve(null),
  ]);

  const userReview = user ? reviews.find((r) => r.authorId === user.id) : undefined;
  const backdrop = tmdbImage(movie.backdrop_path, "original");
  const poster = tmdbImage(movie.poster_path, "w500");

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
              alt={movie.title}
              width={220}
              height={330}
              className="hidden w-48 flex-none rounded-xl shadow-2xl sm:block"
            />
          )}
          <div className="flex flex-1 flex-col justify-end gap-3">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{movie.title}</h1>
            {movie.tagline && <p className="italic text-muted-foreground">{movie.tagline}</p>}
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {movie.vote_average.toFixed(1)}
              </span>
              <span>({movie.vote_count.toLocaleString()} votes)</span>
              <span>•</span>
              <span>{formatYear(movie.release_date)}</span>
              {movie.runtime && (
                <>
                  <span>•</span>
                  <span>{formatRuntime(movie.runtime)}</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <Badge key={genre.id} variant="secondary">
                  {genre.name}
                </Badge>
              ))}
            </div>
            <p className="max-w-3xl text-foreground/90">{movie.overview}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <AddToWatchlistButton
                tmdbId={tmdbId}
                mediaType="movie"
                isSignedIn={Boolean(user)}
                watchlists={watchlists.map((wl) => ({
                  id: wl.id,
                  name: wl.name,
                  hasMovie: wl.movies.length > 0,
                }))}
              />
              <MarkWatchedButton
                tmdbId={tmdbId}
                mediaType="movie"
                isSignedIn={Boolean(user)}
                initialWatched={Boolean(watchedEntry)}
              />
              {user && !userReview && (
                <ReviewFormDialog
                  tmdbId={tmdbId}
                  mediaType="movie"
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

      {movie.credits && <CastList cast={movie.credits.cast} />}

      {movie.recommendations && movie.recommendations.results.length > 0 && (
        <SectionRow title="Recommended" items={movie.recommendations.results} mediaType="movie" />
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
                review={{ ...review, mediaType: "movie" }}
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
