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

        {/* Dictionnaire des aliments */}
        <FoodDictionary searchTerm={search} setSearchTerm={setSearch} />
      </main>

      <Footer />
    </div>
  );
}
