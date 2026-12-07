import { redirect } from "next/navigation";
import { TopBar } from "@/components/Logo";
import { TabBar } from "@/components/TabBar";
import { currentUser, getProfile } from "@/lib/auth";
import { getSeason } from "@/lib/seasons";

/** Schermen met tabbalk. Alleen voor ingelogde gebruikers met een gekozen seizoen. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const season = getSeason((await getProfile(user.id))?.season);
  if (!season) redirect("/vragenlijst");

  return (
    <>
      <div className="app">
        <TopBar right={season.name} />
        <main>{children}</main>
      </div>
      <TabBar />
    </>
  );
}
