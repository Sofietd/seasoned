"use server";

import { redirect } from "next/navigation";
import { createUser, currentUser, endSession, getProfile, saveSeason, startSession, verifyUser } from "@/lib/auth";
import { getSeason } from "@/lib/seasons";

export type FormState = { error?: string; email?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!EMAIL_RE.test(email)) return { error: "Vul een geldig e-mailadres in.", email };
  if (password.length < 8) return { error: "Kies een wachtwoord van minstens 8 tekens.", email };
  const user = await createUser(email, password);
  if (user === "exists") return { error: "Er is al een account met dit e-mailadres. Log in.", email };
  await startSession(user.id);
  redirect("/seizoen");
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const user = await verifyUser(email, password);
  if (!user) return { error: "Dit e-mailadres en wachtwoord horen niet bij elkaar.", email };
  await startSession(user.id);
  const profile = await getProfile(user.id);
  redirect(profile?.season ? "/paspoort" : "/seizoen");
}

export async function signOut() {
  await endSession();
  redirect("/inloggen");
}

export async function chooseSeason(form: FormData) {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const key = String(form.get("season") ?? "");
  if (!getSeason(key)) redirect("/seizoen");
  await saveSeason(user.id, key);
  redirect("/paspoort");
}
