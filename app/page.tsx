import { redirect } from "next/navigation";
import { currentUser, getProfile } from "@/lib/auth";

export default async function Home() {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  redirect(profile?.season ? "/paspoort" : "/vragenlijst");
}
