import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { SettingsForm } from "@/components/settings-form";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your public profile.</p>
      </div>
      <SettingsForm
        initialUsername={user.username}
        initialBio={user.bio ?? ""}
        initialAvatarUrl={user.avatarUrl ?? ""}
      />
    </div>
  );
}
