"use client";

import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";

type Food = {
  id: string;
  name: string;
  calories_per_100g: number;
  proteins: number;
  carbs: number;
  lipids: number;
};

export default function FoodDictionary({
  searchTerm,
  setSearchTerm,
}: {
  searchTerm: string;
  setSearchTerm: (v: string) => void;
}) {
  const [foods, setFoods] = useState<Food[]>([]);
  const [selected, setSelected] = useState<Food | null>(null);

  useEffect(() => {
    import("@/lib/supabase").then(async ({ supabase }) => {
      const res = await supabase?.from("ingredients").select("*").order("name");
      setFoods(res?.data ?? []);
    });
  }, []);

  const found = searchTerm.trim()
    ? foods
        .filter((f) => f.name.toLowerCase().includes(searchTerm.trim().toLowerCase()))
        .slice(0, 10)
    : [];

  useEffect(() => {
    const next = searchTerm.trim()
      ? foods.filter((f) => f.name.toLowerCase().includes(searchTerm.trim().toLowerCase())).slice(0, 10)[0]
      : undefined;
    setSelected(next ?? null);
  }, [searchTerm, foods]);

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-serif font-bold text-naya-text mb-4">
        Rechercher un aliment
      </h2>
      
      <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Igname, arachide, poisson..."
        aria-label="Rechercher un aliment"
        className="w-full px-4 py-3 border border-gray-300 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-green"
      />

      {searchTerm.trim() && found.length === 0 && (
        <p className="mt-4 text-sm text-naya-text/60">Aucun aliment trouvé.</p>
      )}

      {found.length > 0 && (
        <div className="mt-6 space-y-3">
          {found.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelected(f)}
              className="flex flex-col sm:flex-row sm:justify-between gap-2 p-3 bg-naya-cream rounded-naya"
            >
              <span className="font-medium text-naya-text">{f.name}</span>
              <span className="text-sm text-naya-text/70">
                100g: {f.calories_per_100g} kcal · P {f.proteins}g · G {f.carbs}g · L{" "}
                {f.lipids}g
              </span>
            </button>
          ))}
        </div>
      )}
      {selected && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[["Calories", `${selected.calories_per_100g} kcal`], ["Protéines", `${selected.proteins} g`], ["Glucides", `${selected.carbs} g`], ["Lipides", `${selected.lipids} g`]].map(([label, value]) => <div key={label} className="rounded-naya bg-naya-green p-4 text-white"><p className="text-xs text-white/70">{label} / 100 g</p><p className="mt-1 text-2xl font-bold">{value}</p></div>)}
        </div>
      )}
    </Card>
  );
}
