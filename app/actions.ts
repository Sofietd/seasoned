"use server";

import { redirect } from "next/navigation";
import { createUser, currentUser, endSession, getProfile, saveAnswers as storeAnswers, startSession, verifyUser } from "@/lib/auth";
import { cleanAnswers } from "@/lib/answers";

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
  redirect("/vragenlijst");
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const user = await verifyUser(email, password);
  if (!user) return { error: "Dit e-mailadres en wachtwoord horen niet bij elkaar.", email };
  await startSession(user.id);
  const profile = await getProfile(user.id);
  redirect(profile?.season ? "/paspoort" : "/vragenlijst");
}

export async function signOut() {
  await endSession();
  redirect("/inloggen");
}

export type SaveResult = { ok: true } | { ok: false; error: string };

/** Bewaart de antwoorden uit de vragenlijst in het account. */
export async function saveAnswers(raw: unknown): Promise<SaveResult> {
  const user = await currentUser();
  if (!user) return { ok: false, error: "Je bent uitgelogd. Log opnieuw in en probeer het nog eens." };
  const answers = cleanAnswers(raw);
  if (!answers) return { ok: false, error: "Er ontbreekt nog een antwoord. Kies een seizoen, een stijl en een gelegenheid." };
  await storeAnswers(user.id, answers);
  return { ok: true };
}
