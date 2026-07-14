import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminUsersTable } from "@/components/admin-users-table";

// Non-admins (including signed-out guests) get a plain 404, not a
// "forbidden" page - the admin dashboard's existence is not disclosed either.
export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") notFound();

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage users and moderate content.</p>
      </div>
      <AdminUsersTable users={users} currentUserId={user.id} />
    </div>
  );
}
