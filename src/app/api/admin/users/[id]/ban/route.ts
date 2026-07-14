import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-error";

const banSchema = z.object({
  banned: z.boolean(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = banSchema.parse(await request.json());

    if (id === admin.id) {
      throw new ApiError(400, "You cannot ban your own account.");
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      throw new ApiError(404, "User not found.");
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isBanned: body.banned },
      select: { id: true, username: true, isBanned: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
