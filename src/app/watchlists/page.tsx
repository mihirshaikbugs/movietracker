import { redirect } from "next/navigation";
import { Plus } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WatchlistCard } from "@/components/watchlist-card";
import { WatchlistFormDialog } from "@/components/watchlist-form-dialog";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default async function WatchlistsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const watchlists = await prisma.watchlist.findMany({
    where: { ownerId: user.id },
    include: { movies: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Watchlists</h1>
          <p className="text-muted-foreground">Organize titles you want to watch.</p>
        </div>
        <WatchlistFormDialog
          trigger={
            <Button>
              <Plus />
              New Watchlist
            </Button>
          }
        />
      </div>

      {watchlists.length === 0 ? (
        <EmptyState
          title="No watchlists yet"
          description="Create your first watchlist to start tracking titles you want to watch."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {watchlists.map((watchlist) => (
            <WatchlistCard key={watchlist.id} watchlist={watchlist} editable />
          ))}
        </div>
      )}
    </div>
  );
}
