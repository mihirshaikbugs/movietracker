import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";

import "@/app/globals.css";
import { Navbar } from "@/components/navbar";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Movie & TV Tracker",
  description: "Discover, track, and review movies and TV shows.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        <body>
          <Navbar />
          <main className="container py-8">{children}</main>
          <Toaster position="bottom-right" />
        </body>
      </html>
    </ClerkProvider>
  );
}
