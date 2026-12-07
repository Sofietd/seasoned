import { redirect } from "next/navigation";
import { TopBar } from "@/components/Logo";
import { AuthForm } from "@/components/AuthForm";
import { currentUser } from "@/lib/auth";

export default async function LoginPage() {
  if (await currentUser()) redirect("/");
  return (
    <div className="app">
      <TopBar />
      <main className="plain">
        <AuthForm />
      </main>
    </div>
  );
}
