"use client";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SuggestedDishes from "@/components/nutrition/SuggestedDishes";
import FoodDictionary from "@/components/nutrition/FoodDictionary";
import { useState } from "react";
import { useNutritionProfile } from "@/hooks/useNutritionProfile";

export default function NutritionPage() {
  const { dailyNeeds, loading } = useNutritionProfile();
  const [search, setSearch] = useState("");
  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#1f2a1f]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pt-28 pb-16">
        <h1 className="font-serif text-4xl md:text-6xl">Vos besoins, vos plats</h1>
        <section className="mt-10 bg-[#173a2a] p-7 text-[#f6f1e7]">
          {loading ? <p>Chargement…</p> : dailyNeeds ? (
            <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {[["Calories", `${dailyNeeds.calories} kcal`], ["Protéines", `${dailyNeeds.proteins} g`], ["Glucides", `${dailyNeeds.carbs} g`], ["Lipides", `${dailyNeeds.lipids} g`]].map(([l, v]) => (
                <div key={l}><dt className="text-sm">{l} par jour</dt><dd className="font-serif text-3xl">{v}</dd></div>
              ))}
            </dl>
          ) : <p><Link href="/profil" className="underline">Renseignez votre profil</Link> pour calculer vos besoins (compte nécessaire).</p>}
          <Link href="/assiette" className="mt-6 inline-block bg-[#b4471f] px-5 py-3 font-semibold text-white">Composer mon assiette</Link>
        </section>
        <p className="mt-6 max-w-2xl text-[#56604f]">Besoins estimés avec la formule de Mifflin-St Jeor, selon votre activité et votre objectif. Cette estimation ne remplace pas un avis médical.</p>
        <SuggestedDishes daily={dailyNeeds?.calories} />
        <div className="mt-12"><FoodDictionary searchTerm={search} setSearchTerm={setSearch} /></div>
      </main>
      <Footer />
    </div>
  );
}
