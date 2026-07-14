import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";

export default async function ProfileRedirectPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  redirect(`/profile/${user.username}`);
}
