"use client";

import { useState, type FormEvent } from "react";
import { Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({ subsets: ["latin"] });

interface ProfileFormProps {
  age: string;
  setAge: (value: string) => void;
  gender: "male" | "female";
  setGender: (value: "male" | "female") => void;
  weight: string;
  setWeight: (value: string) => void;
  height: string;
  setHeight: (value: string) => void;
  activityLevel: string;
  setActivityLevel: (value: string) => void;
  goal: "lose" | "maintain" | "gain";
  setGoal: (value: "lose" | "maintain" | "gain") => void;
  onCalculate: () => void;
}

type Field = "age" | "weight" | "height";

const rules = {
  age: { label: "Âge", unit: "ans", min: 18, max: 100 },
  weight: { label: "Poids", unit: "kg", min: 30, max: 250 },
  height: { label: "Taille", unit: "cm", min: 120, max: 230 },
} as const;

const activities = [
  { value: "sedentary", label: "Sédentaire", hint: "Peu de sport" },
  { value: "light", label: "Léger", hint: "1 à 3 j / semaine" },
  { value: "moderate", label: "Modéré", hint: "3 à 5 j / semaine" },
  { value: "active", label: "Actif", hint: "6 à 7 j / semaine" },
  { value: "veryActive", label: "Intense", hint: "Sport ou métier physique" },
];

const goals = [
  { value: "lose", label: "Perdre du poids" },
  { value: "maintain", label: "Garder mon poids" },
  { value: "gain", label: "Prendre du poids" },
] as const;

function check(field: Field, value: string) {
  const { label, unit, min, max } = rules[field];
  if (!value.trim()) return `${label} : ce champ est obligatoire.`;
  const n = Number(value);
  if (Number.isNaN(n)) return `${label} : écrivez un nombre.`;
  if (n < min || n > max) return `${label} : entre ${min} et ${max} ${unit}.`;
  return "";
}

const choice = (on: boolean) =>
  `rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 ${
    on ? "border-emerald-700 bg-emerald-700 text-white" : "border-zinc-200 bg-white text-zinc-700 hover:border-emerald-400"
  }`;

export default function ProfileForm(props: ProfileFormProps) {
  const { gender, setGender, activityLevel, setActivityLevel, goal, setGoal, onCalculate } = props;
  const values = { age: props.age, weight: props.weight, height: props.height };
  const setters = { age: props.setAge, weight: props.setWeight, height: props.setHeight };
  const [tried, setTried] = useState(false);
  const fields = Object.keys(rules) as Field[];
  const errors = fields.map((f) => check(f, values[f]));
  const missing = errors.filter(Boolean).length;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const form = e.currentTarget;
    const bad = fields.find((f) => check(f, values[f]));
    if (bad) {
      form.querySelector<HTMLInputElement>(`input[name="${bad}"]`)?.focus();
      return;
    }
    onCalculate();
    setTimeout(() => form.nextElementSibling?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  return (
    <form onSubmit={submit} noValidate className="grid overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xl lg:grid-cols-[1fr_300px]">
      <div className="space-y-7 p-5 sm:p-8">
        <fieldset>
          <legend className={`${playfair.className} mb-4 text-2xl text-zinc-900`}>Vos mesures</legend>
          <div className="mb-4 grid max-w-xs grid-cols-2 gap-2">
            {(["female", "male"] as const).map((g) => (
              <button key={g} type="button" aria-pressed={gender === g} onClick={() => setGender(g)} className={`${choice(gender === g)} !text-center text-sm font-bold`}>
                {g === "female" ? "Femme" : "Homme"}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {fields.map((f, i) => {
              const error = tried || values[f].length >= 2 ? errors[i] : "";
              return (
                <div key={f}>
                  <label htmlFor={f} className="mb-1.5 block text-sm font-semibold text-zinc-700">{rules[f].label}</label>
                  <div className={`flex items-center rounded-xl border-2 px-3 focus-within:ring-4 ${error ? "border-red-500 bg-red-50 focus-within:ring-red-100" : "border-zinc-200 focus-within:border-emerald-600 focus-within:ring-emerald-100"}`}>
                    <input
                      id={f}
                      name={f}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={values[f]}
                      onChange={(e) => setters[f](e.target.value.replace(",", ".").replace(/[^0-9.]/g, "").slice(0, 5))}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? `${f}-error` : undefined}
                      className="w-full min-w-0 bg-transparent py-3 text-lg font-bold text-zinc-900 outline-none"
                    />
                    <span className="text-sm text-zinc-500">{rules[f].unit}</span>
                  </div>
                  {error && <p id={`${f}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
                </div>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className={`${playfair.className} mb-4 text-2xl text-zinc-900`}>Votre activité</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {activities.map((a) => (
              <button key={a.value} type="button" aria-pressed={activityLevel === a.value} onClick={() => setActivityLevel(a.value)} className={choice(activityLevel === a.value)}>
                <span className="block text-sm font-bold">{a.label}</span>
                <span className="block text-xs opacity-75">{a.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={`${playfair.className} mb-4 text-2xl text-zinc-900`}>Votre objectif</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {goals.map((g) => (
              <button key={g.value} type="button" aria-pressed={goal === g.value} onClick={() => setGoal(g.value)} className={`${choice(goal === g.value)} text-sm font-bold`}>
                {g.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="flex flex-col items-center justify-center gap-5 bg-emerald-950 p-8 text-center text-white">
        <div
          className="flex h-36 w-36 items-center justify-center rounded-full transition-all"
          style={{ background: `conic-gradient(#f59e0b ${(3 - missing) * 120}deg, rgba(255,255,255,.15) 0deg)` }}
        >
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-emerald-950">
            <span className={`${playfair.className} text-3xl`}>{3 - missing}/3</span>
            <span className="text-xs text-emerald-200">mesures</span>
          </div>
        </div>
        <p className="text-sm text-emerald-100" aria-live="polite">
          {missing === 0
            ? "Tout est prêt. Découvrez vos besoins du jour."
            : tried
              ? "Corrigez les champs en rouge pour continuer."
              : "Renseignez votre âge, votre poids et votre taille."}
        </p>
        <button type="submit" className="rounded-full bg-amber-400 px-7 py-3 text-sm font-bold text-emerald-950 transition hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200">
          Calculer mes besoins
        </button>
      </aside>
    </form>
  );
}
