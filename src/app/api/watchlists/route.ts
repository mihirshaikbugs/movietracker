import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

const createSchema = z.object({
  name: z.string().trim().min(1).max(80),
  isPrivate: z.boolean().default(true),
});

/** Only ever returns watchlists owned by the signed-in user. */
export async function GET() {
  try {
    const user = await requireUser();
    const watchlists = await prisma.watchlist.findMany({
      where: { ownerId: user.id },
      include: { movies: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(watchlists);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = createSchema.parse(await request.json());

    const watchlist = await prisma.watchlist.create({
      data: {
        name: body.name,
        isPrivate: body.isPrivate,
        ownerId: user.id,
      },
      include: { movies: true },
    });

    return NextResponse.json(watchlist, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
