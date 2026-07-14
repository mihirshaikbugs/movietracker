"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldBan, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export interface AdminUserRow {
  id: string;
  username: string;
  email: string;
  role: string;
  isBanned: boolean;
  createdAt: string | Date;
  _count: { reviews: number; watchlists: number };
}

export function AdminUsersTable({ users, currentUserId }: { users: AdminUserRow[]; currentUserId: string }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function toggleBan(id: string, banned: boolean) {
    setPendingId(id);
    try {
      const res = await fetch(`/api/admin/users/${id}/ban`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banned }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to update user.");
      }
      toast.success(banned ? "User banned." : "User unbanned.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Reviews</th>
            <th className="px-4 py-3">Watchlists</th>
            <th className="px-4 py-3">Joined</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3">
                <p className="font-medium">@{u.username}</p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </td>
              <td className="px-4 py-3">
                <Badge variant={u.role === "ADMIN" ? "default" : "secondary"}>{u.role}</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge variant={u.isBanned ? "destructive" : "outline"}>
                  {u.isBanned ? "Banned" : "Active"}
                </Badge>
              </td>
              <td className="px-4 py-3">{u._count.reviews}</td>
              <td className="px-4 py-3">{u._count.watchlists}</td>
              <td className="px-4 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>
              <td className="px-4 py-3 text-right">
                {u.id === currentUserId ? (
                  <span className="text-xs text-muted-foreground">You</span>
                ) : (
                  <Button
                    size="sm"
                    variant={u.isBanned ? "outline" : "destructive"}
                    disabled={pendingId === u.id}
                    onClick={() => toggleBan(u.id, !u.isBanned)}
                  >
                    {u.isBanned ? <ShieldCheck /> : <ShieldBan />}
                    {u.isBanned ? "Unban" : "Ban"}
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
