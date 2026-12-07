import { redirect } from "next/navigation";
import { TopBar } from "@/components/Logo";
import { Quiz } from "@/components/Quiz";
import { currentUser, getProfile } from "@/lib/auth";
import { DEFAULT_ANSWERS, STEPS, type Step } from "@/lib/answers";

export default async function QuizPage({ searchParams }: { searchParams: Promise<{ stap?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  const { stap } = await searchParams;
  // Eén stap aanpassen kan alleen als de vragenlijst al eens is ingevuld.
  const only = profile?.answers && STEPS.includes(stap as Step) ? (stap as Step) : undefined;

  return (
    <div className="app">
      <TopBar />
      <main className="plain">
        <Quiz
          key={only ?? "all"}
          only={only}
          initial={{ ...DEFAULT_ANSWERS, ...profile?.answers, season: profile?.season ?? null }}
        />
      </main>
    </div>
  );
}
