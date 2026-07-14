import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

/** Admin-only. Regular users must receive 403, never a partial/empty list. */
export async function GET() {
  try {
    await requireAdmin();

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isBanned: true,
        createdAt: true,
        _count: { select: { reviews: true, watchlists: true } },
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    return handleApiError(error);
  }
}
