"use client";

import Link from "next/link";
import Image from "next/image";
import OptimizedImage from "@/components/OptimizedImage";
import { Clock, Flame, Heart, MapPin, ChefHat } from "lucide-react";
import { Recipe } from "@/lib/types";
import { calculatePerServing } from "@/lib/nutrition";
import { generateRecipeLink } from "@/lib/recipe-links";
import { useState, useEffect } from "react";
import { getRecipeImage } from "@/lib/recipe-image";

interface RecipeCardProps {
  recipe: Recipe;
  category?: string;
  priority?: boolean;
  variant?: "default" | "editorial";
  className?: string;
}

const DIFFICULTY_STYLES: Record<string, { bg: string; text: string }> = {
  Facile:   { bg: "bg-emerald-500/90", text: "text-white" },
  Moyen:    { bg: "bg-amber-500/90",   text: "text-white" },
  Difficile:{ bg: "bg-red-500/90",     text: "text-white" },
};

export default function RecipeCard({
  recipe,
  category = "Recette",
  priority = false,
  variant = "default",
  className = "",
}: RecipeCardProps) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const nutrition = recipe.recipe_ingredients
    ? calculatePerServing(recipe.recipe_ingredients, recipe.servings)
    : null;

  const difficulty = recipe.difficulty;
  const diffStyle = difficulty ? DIFFICULTY_STYLES[difficulty] : null;

  // Charger l'état favori réel depuis Supabase
  useEffect(() => {
    let cancelled = false;
    async function checkFavorite() {
      try {
        const { isRecipeFavorited } = await import("@/lib/actions/favorites");
        const result = await isRecipeFavorited(recipe.id);
        if (!cancelled) setIsFavorited(result);
      } catch {
        // non connecté — on laisse false
      }
    }
    checkFavorite();
    return () => { cancelled = true; };
  }, [recipe.id]);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const { toggleFavorite: toggleFavoriteAction } = await import(
        "@/lib/actions/favorites"
      );
      const result = await toggleFavoriteAction(recipe.id);
      setIsFavorited(result.favorited);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const favoriteLabel = isFavorited ? "Retirer des favoris" : "Ajouter aux favoris";

  const macros = nutrition ? [["Prot.", nutrition.proteins, "#173a2a"], ["Gluc.", nutrition.carbs, "#e8a35b"], ["Lip.", nutrition.lipids, "#b4471f"]] as const : [];
  const sum = macros.reduce((t, m) => t + m[1], 0) || 1;

  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-naya border border-gray-200 bg-white transition hover:shadow-lg ${className}`}>
      <Link href={generateRecipeLink(recipe)} className="flex flex-1 flex-col">
        <div className="relative aspect-[4/3] bg-naya-cream">
          {getRecipeImage(recipe) && <OptimizedImage src={getRecipeImage(recipe)!} alt={recipe.title} fill priority={priority} loading={priority ? "eager" : "lazy"} quality={90} sizes="(max-width: 640px) 100vw, 400px" className="object-cover" />}
          {difficulty && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-naya-text">{difficulty}</span>}
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-serif text-xl text-naya-text">{recipe.title}</h3>
          <p className="mt-1 flex justify-between text-sm text-naya-text/70">
            <span>{recipe.prep_time} min</span>
            {nutrition && <strong className="text-naya-terracotta">{nutrition.calories} kcal / portion</strong>}
          </p>
          {nutrition && (
            <div className="mt-auto pt-4">
              <div className="flex h-2 overflow-hidden rounded-full">{macros.map(([l, v, c]) => <span key={l} style={{ width: `${(v / sum) * 100}%`, background: c }} />)}</div>
              <div className="mt-2 flex justify-between text-xs text-naya-text/60">{macros.map(([l, v, c]) => <span key={l}><i className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: c }} />{l} {Math.round(v)} g</span>)}</div>
            </div>
          )}
        </div>
      </Link>
      <button onClick={toggleFavorite} aria-pressed={isFavorited} aria-label={favoriteLabel} className="absolute right-3 top-3 rounded-full bg-white p-2 shadow hover:shadow-md transition-shadow"><Heart size={18} className={isFavorited ? "fill-naya-terracotta text-naya-terracotta" : "text-naya-text"} /></button>
      {showToast && <p role="status" className="absolute inset-x-3 top-14 rounded-md bg-naya-green p-2 text-center text-sm text-white">Connectez-vous pour gérer vos favoris.</p>}
    </article>
  );
}
