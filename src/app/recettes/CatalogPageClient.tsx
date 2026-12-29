"use client";

import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import Navbar from "@/components/Navbar";
import RecipeCard from "@/components/RecipeCard";
import Footer from "@/components/Footer";
import PageHeader from "@/components/ui/PageHeader";
import type { Recipe } from "@/lib/types";

interface CatalogPageClientProps {
  initialRecipes: Recipe[];
}

export default function CatalogPageClient({ initialRecipes }: CatalogPageClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [country, setCountry] = useState("Tous les pays");
  const [category, setCategory] = useState("Toutes les catégories");
  const [countryOpen, setCountryOpen] = useState(false);
  const countries = Array.from(new Set(initialRecipes.map((r) => r.country).filter(Boolean))) as string[];
  const categories = Array.from(new Map(initialRecipes.map((r) => r.categories).filter(Boolean).map((c) => [c!.id, c!])).values());

  const filteredRecipes = initialRecipes.filter((recipe) =>
    recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (country === "Tous les pays" || recipe.country === country) &&
    (category === "Toutes les catégories" || recipe.categories?.id === category)
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="mb-4 text-xs uppercase tracking-[0.24em] text-naya-ochre">Le catalogue Naya</p>
          <h1 className="max-w-3xl font-serif text-5xl font-bold leading-tight text-black md:text-6xl">Des recettes africaines à raconter et à goûter.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-black/65">Explorez les plats, leurs origines et leurs valeurs nutritionnelles par portion.</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Barre de recherche */}
        <div className="mb-10 flex flex-col gap-3 border-b border-black/10 pb-6 md:flex-row md:items-center">
          <div className="relative max-w-xl flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-naya-text/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une recette..."
              className="w-full rounded-naya border border-black/20 bg-white py-3 pl-12 pr-4 text-black focus:border-black focus:outline-none"
            />
          </div>
          <div className="relative flex items-center gap-2 text-sm text-black/60">
            <span className="sr-only">Filtrer par catégorie</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="min-w-52 rounded-naya border border-black/20 bg-white px-4 py-3 text-black hover:border-black">
              <option value="Toutes les catégories">Toutes les catégories</option>
              {categories.map((item) => <option key={item.id} value={item.id}>{item.title || item.name}</option>)}
            </select>
          </div>
          <div className="relative flex items-center gap-2 text-sm text-black/60">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Filtrer par pays</span>
            <button type="button" aria-haspopup="listbox" aria-expanded={countryOpen} onClick={() => setCountryOpen(!countryOpen)} className="flex min-w-48 items-center justify-between gap-5 rounded-naya border border-black/20 bg-white px-4 py-3 text-left text-black hover:border-black">
              <span>{country}</span><span className="text-black/40">⌄</span>
            </button>
            {countryOpen && (
              <div role="listbox" className="absolute right-0 top-full z-20 mt-2 min-w-48 overflow-hidden rounded-naya border border-black/15 bg-white p-1 shadow-xl">
                {["Tous les pays", ...countries].map((item) => (
                  <button key={item} type="button" role="option" aria-selected={country === item} onClick={() => { setCountry(item); setCountryOpen(false); }} className={`block w-full rounded px-3 py-2 text-left text-sm ${country === item ? "bg-black text-white" : "text-black hover:bg-naya-cream"}`}>{item}</button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Résultats */}
        {filteredRecipes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-naya-text/60">Aucune recette trouvée.</p>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-black/55">
              {filteredRecipes.length} recette{filteredRecipes.length > 1 ? "s" : ""} trouvée{filteredRecipes.length > 1 ? "s" : ""}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
