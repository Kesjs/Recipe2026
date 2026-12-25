"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/ui/PageHeader";
import FoodDictionary from "@/components/nutrition/FoodDictionary";
import { useState } from "react";

export default function NutritionPage() {
  const [search, setSearch] = useState("");

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <PageHeader
        title="Comment nous calculons"
        description="Comprendre les valeurs nutritionnelles affichées pour chaque recette"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <section className="mb-10 max-w-3xl">
          <h2 className="text-2xl font-serif font-bold text-black mb-4">Calcul par portion</h2>
          <p className="text-black/70 leading-relaxed">
            Pour chaque recette, nous additionnons les apports de ses ingrédients puis nous divisons le total par le nombre de portions. Les calories, protéines, glucides et lipides sont indiqués par portion, avec un arrondi lisible.
          </p>
          <p className="text-black/70 leading-relaxed mt-4">
            Ces valeurs sont des estimations fondées sur les données de composition retenues pour chaque aliment. Elles peuvent varier selon la variété, la cuisson, les pertes d&apos;eau et la quantité d&apos;huile réellement absorbée.
          </p>
        </section>

        <section className="mb-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-naya bg-black p-7 text-white">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/60">Exemple simple</p>
            <h2 className="font-serif text-2xl font-bold">Un plat pour quatre personnes</h2>
            <p className="mt-4 leading-relaxed text-white/75">
              Si une recette contient 800 g de riz à 130 kcal pour 100 g, elle apporte 1 040 kcal au total. Divisée en 4 portions, elle apporte 260 kcal de riz par portion.
            </p>
          </div>
          <div className="rounded-naya border border-black/15 bg-naya-cream p-7">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-naya-ochre">Pourquoi c&apos;est utile</p>
            <h2 className="font-serif text-2xl font-bold text-black">Comparer sans deviner</h2>
            <p className="mt-4 leading-relaxed text-black/70">
              Sur une fiche recette, ces chiffres permettent de comparer deux plats, d&apos;adapter les quantités et de comprendre ce que représente une portion, sans prétendre remplacer un avis médical.
            </p>
          </div>
        </section>

        <section className="mb-12 max-w-3xl border-y border-black/15 py-8">
          <h2 className="font-serif text-2xl font-bold text-black">Comment lire une fiche recette</h2>
          <ol className="mt-5 space-y-3 text-black/70">
            <li><strong className="text-black">1.</strong> Regardez les calories par portion, et non seulement le total de la recette.</li>
            <li><strong className="text-black">2.</strong> Comparez les protéines, glucides et lipides selon le plat choisi.</li>
            <li><strong className="text-black">3.</strong> Tenez compte des limites : cuisson, huile absorbée, variété de l&apos;aliment et quantité réelle servie.</li>
          </ol>
        </section>

        {/* Dictionnaire des aliments */}
        <FoodDictionary searchTerm={search} setSearchTerm={setSearch} />
      </main>

      <Footer />
    </div>
  );
}
