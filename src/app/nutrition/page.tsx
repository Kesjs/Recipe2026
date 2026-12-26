"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/ui/PageHeader";
import FoodDictionary from "@/components/nutrition/FoodDictionary";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useNutritionProfile } from "@/hooks/useNutritionProfile";
import { calculatePerServing } from "@/lib/nutrition";

export default function NutritionPage() {
  const [search, setSearch] = useState("");
  const { dailyNeeds, loading: profileLoading, isAuthenticated } = useNutritionProfile();
  const [example, setExample] = useState<any>(null);

  useEffect(() => {
    import("@/lib/supabase").then(async ({ supabase }) => {
      const { data } = await supabase?.from("recipes").select("title, servings, recipe_ingredients(*, ingredients(*))").limit(1).maybeSingle() ?? {};
      if (data?.recipe_ingredients?.length) setExample({ ...data, nutrition: calculatePerServing(data.recipe_ingredients, data.servings || 4) });
    });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <PageHeader title="Que contiennent vos aliments ?" description="Consultez les valeurs estimées pour 100 g et comprenez le calcul par portion." />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <FoodDictionary searchTerm={search} setSearchTerm={setSearch} />

        <section className="my-10 rounded-naya border border-naya-green/10 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-serif text-2xl font-bold text-black">Mes besoins</h2><p className="mt-1 text-sm text-black/60">Une estimation quotidienne calculée à partir de votre profil.</p></div>{!profileLoading && !dailyNeeds && <Link href={isAuthenticated ? "/profil" : "/auth"} className="rounded-naya bg-naya-green px-5 py-3 text-sm font-semibold text-white">{isAuthenticated ? "Créer mon profil" : "Se connecter"}</Link>}</div>
          {dailyNeeds ? <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">{[["Calories", `${dailyNeeds.calories} kcal`], ["Protéines", `${dailyNeeds.proteins} g`], ["Glucides", `${dailyNeeds.carbs} g`], ["Lipides", `${dailyNeeds.lipids} g`]].map(([label, value]) => <div key={label} className="rounded-naya bg-naya-cream p-4"><p className="text-xs text-black/60">{label}</p><p className="mt-1 text-xl font-bold text-naya-green">{value}</p></div>)}</div> : !profileLoading && <p className="mt-5 text-sm text-black/65">{isAuthenticated ? "Complétez votre profil pour enregistrer vos besoins personnels." : "Connectez-vous pour enregistrer vos besoins personnels et les retrouver ici."} <Link href={isAuthenticated ? "/profil" : "/auth"} className="font-semibold text-naya-terracotta underline">{isAuthenticated ? "Créer mon profil" : "Se connecter"}</Link></p>}
        </section>

        <section className="mb-10 rounded-naya bg-naya-cream p-6"><h2 className="font-serif text-2xl font-bold text-black">Comment le calcul fonctionne</h2><p className="mt-3 text-black/70">Ingrédients (g) → total de la recette → ÷ nombre de portions.</p>{example && <p className="mt-3 text-sm text-black/65">Exemple avec <strong>{example.title}</strong> : {example.nutrition.calories} kcal, {example.nutrition.proteins} g de protéines, {example.nutrition.carbs} g de glucides et {example.nutrition.lipids} g de lipides par portion.</p>}<p className="mt-3 text-sm text-black/60">Les valeurs sont des estimations fondées sur les ingrédients et quantités renseignés.</p><p className="mt-1 text-sm text-black/60">Elles peuvent varier selon le produit, la cuisson et la quantité réellement servie.</p></section>

        <section className="mb-12 max-w-3xl border-y border-black/15 py-8">
          <h2 className="font-serif text-2xl font-bold text-black">Comment lire une fiche recette</h2>
          <ol className="mt-5 space-y-3 text-black/70">
            <li><strong className="text-black">1.</strong> Regardez les calories par portion, et non seulement le total de la recette.</li>
            <li><strong className="text-black">2.</strong> Comparez les protéines, glucides et lipides selon le plat choisi.</li>
            <li><strong className="text-black">3.</strong> Tenez compte des limites : cuisson, huile absorbée, variété de l&apos;aliment et quantité réelle servie.</li>
          </ol>
        </section>

      </main>

      <Footer />
    </div>
  );
}
