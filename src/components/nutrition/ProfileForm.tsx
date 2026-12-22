"use client";

import { useEffect, useRef, useState } from "react";
import { Target, ChevronDown, Check } from "lucide-react";
import { Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({ subsets: ["latin"] });

const activities = [
  { value: "sedentary", label: "Sédentaire", hint: "Peu ou pas de sport" },
  { value: "light", label: "Légèrement actif", hint: "1 à 3 jours par semaine" },
  { value: "moderate", label: "Modérément actif", hint: "3 à 5 jours par semaine" },
  { value: "active", label: "Très actif", hint: "6 à 7 jours par semaine" },
  { value: "veryActive", label: "Extrêmement actif", hint: "Sport intense ou travail physique" },
];

const labelClass = "block text-[11px] font-bold uppercase tracking-widest text-zinc-500";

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

export default function ProfileForm({
  age,
  setAge,
  gender,
  setGender,
  weight,
  setWeight,
  height,
  setHeight,
  activityLevel,
  setActivityLevel,
  goal,
  setGoal,
  onCalculate,
}: ProfileFormProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const selected = activities.find((a) => a.value === activityLevel) ?? activities[0];
  const complete = Boolean(parseInt(age) && parseFloat(weight) && parseFloat(height));

  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menuRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const fields = [
    { label: "Âge", unit: "ans", value: age, set: setAge, example: "25" },
    { label: "Poids", unit: "kg", value: weight, set: setWeight, example: "70" },
    { label: "Taille", unit: "cm", value: height, set: setHeight, example: "175" },
  ];

  return (
    <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-white to-emerald-50 p-6 shadow-xl md:p-8">
      <div className="mb-7 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-200">
          <Target className="h-6 w-6" />
        </div>
        <div>
          <h2 className={`${playfair.className} text-2xl italic text-zinc-900`}>Votre Profil</h2>
          <p className="text-sm text-zinc-500">Quelques informations pour estimer vos besoins du jour</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {fields.map((f) => (
          <label key={f.label} className="space-y-2">
            <span className={labelClass}>{f.label}</span>
            <span className="flex items-center rounded-2xl border border-zinc-200 bg-white px-4 transition focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100">
              <input
                type="number"
                inputMode="numeric"
                min="1"
                value={f.value}
                onChange={(e) => f.set(e.target.value)}
                placeholder={`Ex. ${f.example}`}
                className="w-full min-w-0 bg-transparent py-3.5 font-bold text-zinc-900 outline-none placeholder:font-normal placeholder:text-zinc-300"
              />
              <span className="text-xs font-bold text-emerald-700">{f.unit}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <span className={labelClass}>Sexe</span>
          <div className="flex rounded-2xl border border-zinc-200 bg-white p-1">
            {(["male", "female"] as const).map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={gender === g}
                onClick={() => setGender(g)}
                className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition ${gender === g ? "bg-emerald-600 text-white shadow-md" : "text-zinc-500 hover:bg-emerald-50"}`}
              >
                {g === "male" ? "Homme" : "Femme"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className={labelClass}>Objectif</span>
          <div className="flex rounded-2xl border border-zinc-200 bg-white p-1">
            {(["lose", "maintain", "gain"] as const).map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={goal === g}
                onClick={() => setGoal(g)}
                className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition ${goal === g ? "bg-zinc-900 text-white shadow-md" : "text-zinc-500 hover:bg-zinc-100"}`}
              >
                {g === "lose" ? "Perdre" : g === "gain" ? "Prendre" : "Garder"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={menuRef} className="relative mb-6 space-y-2">
        <span className={labelClass}>Activité</span>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={`flex w-full items-center justify-between rounded-2xl border bg-white px-4 py-3 text-left transition ${open ? "border-emerald-500 ring-4 ring-emerald-100" : "border-zinc-200 hover:border-emerald-300"}`}
        >
          <span>
            <span className="block font-bold text-zinc-900">{selected.label}</span>
            <span className="block text-xs text-zinc-500">{selected.hint}</span>
          </span>
          <ChevronDown className={`h-5 w-5 text-emerald-600 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-zinc-100 bg-white p-2 shadow-2xl">
            {activities.map((a) => (
              <button
                key={a.value}
                type="button"
                onClick={() => {
                  setActivityLevel(a.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${a.value === activityLevel ? "bg-emerald-50" : "hover:bg-zinc-50"}`}
              >
                <span>
                  <span className="block text-sm font-bold text-zinc-900">{a.label}</span>
                  <span className="block text-xs text-zinc-500">{a.hint}</span>
                </span>
                {a.value === activityLevel && <Check className="h-4 w-4 text-emerald-600" />}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onCalculate}
        disabled={!complete}
        className="w-full rounded-2xl bg-emerald-600 py-4 font-bold text-white shadow-lg transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none"
      >
        {complete ? "Calculer mes besoins" : "Remplissez l’âge, le poids et la taille"}
      </button>
    </div>
  );
}
