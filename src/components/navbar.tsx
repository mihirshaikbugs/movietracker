import Link from "next/link";
import { Suspense } from "react";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { Clapperboard } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/search-bar";
import { UserNav } from "@/components/user-nav";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <Clapperboard className="h-6 w-6 text-primary" />
            <span className="hidden sm:inline">Movie &amp; TV Tracker</span>
          </Link>
          <nav className="hidden items-center gap-4 text-sm font-medium text-muted-foreground md:flex">
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <Link href="/search" className="transition-colors hover:text-foreground">
              Discover
            </Link>
            {user && (
              <>
                <Link href="/watchlists" className="transition-colors hover:text-foreground">
                  My Watchlists
                </Link>
                <Link href="/watched" className="transition-colors hover:text-foreground">
                  Watched
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3">
          <Suspense fallback={<div className="h-9 w-full max-w-sm" />}>
            <SearchBar />
          </Suspense>
          <SignedOut>
            <SignInButton mode="modal">
              <Button size="sm">Sign in</Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            {user && (
              <UserNav
                username={user.username}
                avatarUrl={user.avatarUrl}
                isAdmin={user.role === "ADMIN"}
              />
            )}
          </SignedIn>
        </div>
      </div>
    </header>
  );
}
