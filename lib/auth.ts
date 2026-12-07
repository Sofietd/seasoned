import "server-only";
import { randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { cookies } from "next/headers";
import { readTable, writeTable } from "./localdb";
import type { Answers } from "./answers";

const scrypt = promisify(scryptCb) as (pw: string, salt: string, len: number) => Promise<Buffer>;

const COOKIE = "seasoned_session";
const SESSION_DAYS = 30;

export type User = { id: string; email: string; salt: string; hash: string; createdAt: string };
type Session = { token: string; userId: string; expiresAt: string };

export type Profile = {
  user_id: string;
  season: string | null;
  source: "eigen_opgave" | "analist";
  updated_at: string;
  /** Leeg zolang de vragenlijst nog niet is ingevuld. */
  answers?: Omit<Answers, "season">;
};

const normEmail = (e: string) => e.trim().toLowerCase();

async function hashPassword(pw: string, salt: string) {
  return (await scrypt(pw, salt, 64)).toString("hex");
}

export async function createUser(email: string, password: string): Promise<User | "exists"> {
  const users = await readTable<User>("users");
  const e = normEmail(email);
  if (users.some((u) => u.email === e)) return "exists";
  const salt = randomBytes(16).toString("hex");
  const user: User = { id: randomUUID(), email: e, salt, hash: await hashPassword(password, salt), createdAt: new Date().toISOString() };
  await writeTable("users", [...users, user]);
  return user;
}

export async function verifyUser(email: string, password: string): Promise<User | null> {
  const users = await readTable<User>("users");
  const user = users.find((u) => u.email === normEmail(email));
  if (!user) return null;
  const a = Buffer.from(await hashPassword(password, user.salt), "hex");
  const b = Buffer.from(user.hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b) ? user : null;
}

export async function startSession(userId: string) {
  const sessions = await readTable<Session>("sessions");
  const now = Date.now();
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(now + SESSION_DAYS * 864e5);
  const alive = sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
  await writeTable("sessions", [...alive, { token, userId, expiresAt: expiresAt.toISOString() }]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const sessions = await readTable<Session>("sessions");
    await writeTable("sessions", sessions.filter((s) => s.token !== token));
  }
  jar.delete(COOKIE);
}

/** De ingelogde gebruiker, of null. */
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const sessions = await readTable<Session>("sessions");
  const s = sessions.find((x) => x.token === token && new Date(x.expiresAt).getTime() > Date.now());
  if (!s) return null;
  const users = await readTable<User>("users");
  return users.find((u) => u.id === s.userId) ?? null;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const profiles = await readTable<Profile>("profiles");
  return profiles.find((p) => p.user_id === userId) ?? null;
}

/** Bewaart de antwoorden uit de vragenlijst. Het seizoen staat apart, zoals in het datamodel. */
export async function saveAnswers(userId: string, answers: Answers) {
  const profiles = await readTable<Profile>("profiles");
  const prev = profiles.find((p) => p.user_id === userId);
  const { season, ...rest } = answers;
  const next: Profile = {
    user_id: userId,
    source: prev?.source ?? "eigen_opgave",
    season,
    answers: rest,
    updated_at: new Date().toISOString(),
  };
  await writeTable("profiles", [...profiles.filter((p) => p.user_id !== userId), next]);
}
