"use client";
import { useEffect, useState } from "react";

type Food = { id: string; name: string; calories_per_100g: number; proteins: number; carbs: number; lipids: number };

export default function FoodDictionary({ searchTerm, setSearchTerm }: { searchTerm: string; setSearchTerm: (v: string) => void }) {
  const [foods, setFoods] = useState<Food[]>([]);
  useEffect(() => {
    import("@/lib/supabase").then(async ({ supabase }) => {
      const res = await supabase?.from("ingredients").select("*").order("name");
      setFoods(res?.data ?? []);
    });
  }, []);
  const found = searchTerm.trim() ? foods.filter((f) => f.name.toLowerCase().includes(searchTerm.trim().toLowerCase())).slice(0, 5) : [];
  return (
    <section className="rounded-xl bg-white p-6">
      <h2 className="font-serif text-2xl">Que contient un aliment ?</h2>
      <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Ex. : igname, arachide, poisson" aria-label="Rechercher un aliment" className="mt-4 min-h-11 w-full rounded-full border border-[#1f2a1f]/20 px-5" />
      {searchTerm.trim() && found.length === 0 && <p className="mt-3 text-sm">Aucun aliment trouvé.</p>}
      <ul>
        {found.map((f) => (
          <li key={f.id} className="flex flex-wrap justify-between gap-2 border-b border-[#1f2a1f]/10 py-3">
            <span className="font-semibold">{f.name}</span>
            <span className="text-sm text-[#56604f]">Pour 100 g : {f.calories_per_100g} kcal · P {f.proteins} g · G {f.carbs} g · L {f.lipids} g</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
