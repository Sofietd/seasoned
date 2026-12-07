"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type FormState } from "@/app/actions";

export function AuthForm() {
  const [mode, setMode] = useState<"in" | "up">("in");
  return mode === "in" ? (
    <Form key="in" mode="in" onSwitch={() => setMode("up")} />
  ) : (
    <Form key="up" mode="up" onSwitch={() => setMode("in")} />
  );
}

function Form({ mode, onSwitch }: { mode: "in" | "up"; onSwitch: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(mode === "in" ? signIn : signUp, {});
  const up = mode === "up";
  return (
    <form action={action} noValidate>
      <h1 className="d display-l">{up ? "Account maken" : "Inloggen"}</h1>
      <p className="lead">
        {up ? "Je kleuren en antwoorden blijven bewaard in je account." : "Welkom terug. Je palet staat voor je klaar."}
      </p>

      <label className="field">
        <span>E-mailadres</span>
        <input className="input" type="email" name="email" autoComplete="email" required defaultValue={state.email} />
      </label>
      <label className="field">
        <span>Wachtwoord</span>
        <input
          className="input"
          type="password"
          name="password"
          autoComplete={up ? "new-password" : "current-password"}
          minLength={up ? 8 : undefined}
          required
        />
      </label>
      {up ? <p className="note">Minstens 8 tekens.</p> : null}

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="btn wide" type="submit" disabled={pending} style={{ marginTop: 24 }}>
        {pending ? "Even geduld" : up ? "Account maken" : "Inloggen"}
      </button>

      <p className="switchlink">
        {up ? "Heb je al een account? " : "Nog geen account? "}
        <button type="button" onClick={onSwitch}>
          {up ? "Inloggen" : "Account maken"}
        </button>
      </p>
      <p className="note">Testversie: accounts worden alleen in deze werkplek bewaard.</p>
    </form>
  );
}
