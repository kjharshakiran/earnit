"use client";

import { useActionState, useState } from "react";
import { loginKidAction, loginParentAction, type LoginState } from "./actions";
import { KID_NAME, APP_NAME } from "@/lib/family";

const initialState: LoginState = {};

export function LoginForm({ parentNames }: { parentNames: string[] }) {
  const [mode, setMode] = useState<"parent" | "kid">("kid");

  return (
    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="mb-6 flex rounded-lg bg-slate-100 p-1 text-sm font-medium">
        <button
          type="button"
          onClick={() => setMode("kid")}
          className={`flex-1 rounded-md py-2 transition ${
            mode === "kid" ? "bg-white text-amber-600 shadow-sm" : "text-slate-500"
          }`}
        >
          {KID_NAME}
        </button>
        <button
          type="button"
          onClick={() => setMode("parent")}
          className={`flex-1 rounded-md py-2 transition ${
            mode === "parent" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"
          }`}
        >
          Parent
        </button>
      </div>

      {mode === "kid" ? <KidLoginForm /> : <ParentLoginForm parentNames={parentNames} />}
    </div>
  );
}

function KidLoginForm() {
  const [state, formAction, pending] = useActionState(loginKidAction, initialState);
  const [pin, setPin] = useState("");

  function press(digit: string) {
    if (pin.length >= 6) return;
    setPin(pin + digit);
  }

  return (
    <form action={formAction} className="flex flex-col items-center gap-4">
      <input type="hidden" name="pin" value={pin} />
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`h-4 w-4 rounded-full border-2 border-amber-400 ${
              i < pin.length ? "bg-amber-500 border-amber-500" : "bg-transparent"
            }`}
          />
        ))}
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button
            type="button"
            key={d}
            onClick={() => press(d)}
            className="h-14 w-14 rounded-full bg-slate-100 text-lg font-semibold hover:bg-slate-200 active:bg-slate-300"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPin("")}
          className="h-14 w-14 rounded-full text-sm font-medium text-slate-500 hover:bg-slate-100"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => press("0")}
          className="h-14 w-14 rounded-full bg-slate-100 text-lg font-semibold hover:bg-slate-200 active:bg-slate-300"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => setPin(pin.slice(0, -1))}
          className="h-14 w-14 rounded-full text-sm font-medium text-slate-500 hover:bg-slate-100"
        >
          ⌫
        </button>
      </div>
      <button
        type="submit"
        disabled={pin.length === 0 || pending}
        className="w-full rounded-lg bg-amber-500 py-2.5 font-medium text-white hover:bg-amber-600 disabled:opacity-40"
      >
        {pending ? "Checking..." : "Log in"}
      </button>
    </form>
  );
}

function ParentLoginForm({ parentNames }: { parentNames: string[] }) {
  const [state, formAction, pending] = useActionState(loginParentAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
        <select
          name="name"
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none"
        >
          {parentNames.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
        <input
          type="password"
          name="password"
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none"
        />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
      >
        {pending ? "Checking..." : "Log in"}
      </button>
    </form>
  );
}
