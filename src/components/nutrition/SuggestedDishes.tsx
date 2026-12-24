"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import RecipeCard from "@/components/RecipeCard";
import { calculatePerServing } from "@/lib/nutrition";

// Classe les recettes selon leur proximité avec un repas (un tiers du besoin quotidien)
export default function SuggestedDishes({ daily }: { daily?: number }) {
  const [recipes, setRecipes] = useState<any[]>([]);
  useEffect(() => {
    import("@/lib/supabase").then(async ({ supabase }) => {
      const res = await supabase?.from("recipes").select("*,recipe_ingredients(recipe_id,ingredient_id,amount_grams,ingredients(*))");
      setRecipes(res?.data ?? []);
    });
  }, []);
  const target = (daily ?? 2000) / 3;
  const gap = (r: any) => Math.abs(calculatePerServing(r.recipe_ingredients, r.servings).calories - target);
  const best = [...recipes].sort((a, b) => gap(a) - gap(b)).slice(0, 3);
  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-serif text-3xl">{daily ? "Des plats pour vous" : "Des idées de repas"}</h2>
        <Link href="/recettes" className="underline">Toutes les recettes</Link>
      </div>
      <p className="mt-2 text-sm text-[#56604f]">Les plus proches de {Math.round(target)} kcal par portion, soit un repas sur trois.</p>
      <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{best.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
    </section>
  );
}
