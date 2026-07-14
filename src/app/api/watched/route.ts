import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

const addSchema = z.object({
  tmdbId: z.number().int().positive(),
  mediaType: z.enum(["MOVIE", "TV"]).or(z.enum(["movie", "tv"]).transform((v) => v.toUpperCase() as "MOVIE" | "TV")),
});

/** Always scoped to the signed-in user - never accepts a userId from the client. */
export async function GET() {
  try {
    const user = await requireUser();
    const watched = await prisma.watchedMovie.findMany({
      where: { userId: user.id },
      orderBy: { watchedAt: "desc" },
    });
    return NextResponse.json(watched);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = addSchema.parse(await request.json());

    const entry = await prisma.watchedMovie.upsert({
      where: {
        userId_tmdbId_mediaType: {
          userId: user.id,
          tmdbId: body.tmdbId,
          mediaType: body.mediaType,
        },
      },
      update: {},
      create: {
        userId: user.id,
        tmdbId: body.tmdbId,
        mediaType: body.mediaType,
      },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
