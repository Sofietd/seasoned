import { redirect } from "next/navigation";

/** Oud adres uit fase 1. Het seizoen kies je nu in de vragenlijst. */
export default function SeasonPage() {
  redirect("/vragenlijst?stap=season");
}
