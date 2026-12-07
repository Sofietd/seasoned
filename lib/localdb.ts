import "server-only";
import { promises as fs } from "fs";
import path from "path";

/**
 * Tijdelijke opslag voor fase 1: JSON-bestanden in de map .data/.
 * Zo werkt inloggen zonder Supabase-account. In een volgende stap
 * vervangen we dit bestand door Supabase; de rest van de app blijft gelijk.
 */
const DIR = path.join(process.cwd(), ".data");

export async function readTable<T>(name: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(path.join(DIR, `${name}.json`), "utf8");
    return JSON.parse(raw) as T[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

export async function writeTable<T>(name: string, rows: T[]): Promise<void> {
  await fs.mkdir(DIR, { recursive: true });
  const file = path.join(DIR, `${name}.json`);
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(rows, null, 2), "utf8");
  await fs.rename(tmp, file);
}
