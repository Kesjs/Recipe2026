"use client";

import { useState } from "react";
import { Search } from "lucide-react";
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

  const filteredRecipes = initialRecipes.filter((recipe) =>
    recipe.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-naya-cream">
      <Navbar />
      
      <PageHeader
        title="Catalogue de recettes"
        description="Découvrez toutes les recettes béninoises disponibles"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Barre de recherche */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-naya-text/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une recette..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-300 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-green"
            />
          </div>
        </div>

        {/* Résultats */}
        {filteredRecipes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-naya-text/60">Aucune recette trouvée.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-naya-text/60 mb-6">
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
