"use client";

import { useState, useEffect } from "react";
import { Search, Globe, Utensils, ChefHat, BookOpen } from "lucide-react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import RecipeCard from "@/components/RecipeCard";
import CardSkeleton from "@/components/CardSkeleton";
import Footer from "@/components/Footer";
import { useQuery } from "@tanstack/react-query";
import { Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({ subsets: ["latin"] });

interface Recipe {
  id: string;
  title: string;
  instructions: string;
  prep_time: number;
  image_url: string;
  created_by: string;
  category_id?: string;
  recipe_ingredients?: any[];
}

interface Category {
  id: string;
  name: string;
  title: string;
  description?: string;
}

interface CatalogPageClientProps {
  initialRecipes: Recipe[];
}

async function fetchRecipes() {
  const { supabase } = await import("@/lib/supabase");
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("recipes")
    .select(`
      *,
      recipe_ingredients (
        ingredient_id,
        amount_grams,
        ingredients (
          id,
          name,
          calories_per_100g,
          proteins,
          carbs,
          lipids
        )
      )
    `)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

const CATEGORY_ICONS: Record<string, any> = {
  "Tout":          BookOpen,
  "Afrique":       Globe,
  "Bénin":         Globe,
  "Rapide":        Utensils,
  "International": ChefHat,
};

export default function CatalogPageClient({ initialRecipes }: CatalogPageClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const { supabase } = await import("@/lib/supabase");
        if (!supabase) return;

        const { data } = await supabase
          .from("categories")
          .select("*")
          .order("name");

        if (data) {
          setCategories(data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    }

    fetchCategories();
  }, []);

  const { data: recipes = initialRecipes, isLoading } = useQuery({
    queryKey: ["recipes"],
    queryFn: fetchRecipes,
    initialData: initialRecipes,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  let filteredRecipes = recipes;

  if (searchQuery) {
    filteredRecipes = filteredRecipes.filter((recipe) =>
      recipe.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  // Priorité: Bénin, Afrique, puis le reste
  const categoryOrder = ["Bénin", "Afrique", "Rapide", "International"];
  const sortedCategories = categories
    .filter(c => c.name !== "Tout")
    .sort((a, b) => {
      const indexA = categoryOrder.indexOf(a.name);
      const indexB = categoryOrder.indexOf(b.name);
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.name.localeCompare(b.name);
    });

  const [active, setActive] = useState("");
  const shown = active ? filteredRecipes.filter((r) => r.category_id === active) : filteredRecipes;
  const chip = "min-h-11 rounded-full border border-[#1f2a1f]/20 bg-white px-5 text-sm font-semibold aria-pressed:border-[#173a2a] aria-pressed:bg-[#173a2a] aria-pressed:text-white";

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#1f2a1f]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-32">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-serif text-4xl md:text-5xl">Nos recettes</h1>
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Rechercher un plat" aria-label="Rechercher un plat" className="min-h-11 w-full rounded-full border border-[#1f2a1f]/20 bg-white px-5 sm:w-80" />
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {[{ id: "", title: "Toutes" }, ...sortedCategories].map((c) => <button key={c.id} aria-pressed={active === c.id} onClick={() => setActive(c.id)} className={chip}>{c.title}</button>)}
        </div>
        <p className="mt-6 text-sm text-[#56604f]">{isLoading ? "Chargement…" : `${shown.length} recette${shown.length > 1 ? "s" : ""}`}</p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r, i) => <RecipeCard key={r.id} recipe={r as any} priority={i < 3} />)}
        </div>
      </main>
      <Footer />
    </div>
  );
}
