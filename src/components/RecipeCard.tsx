"use client";

import Link from "next/link";
import OptimizedImage from "@/components/OptimizedImage";
import { Heart } from "lucide-react";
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
  onFavoriteChange?: (recipeId: string, favorited: boolean) => void;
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
  onFavoriteChange,
}: RecipeCardProps) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [favoritePending, setFavoritePending] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const nutrition = recipe.recipe_ingredients
    ? calculatePerServing(recipe.recipe_ingredients, recipe.servings)
    : null;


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
    if (favoritePending) return;
    const previous = isFavorited;
    setIsFavorited(!previous);
    setFavoritePending(true);
    try {
      const { toggleFavorite: toggleFavoriteAction } = await import(
        "@/lib/actions/favorites"
      );
      const result = await toggleFavoriteAction(recipe.id);
      setIsFavorited(result.favorited);
      onFavoriteChange?.(recipe.id, result.favorited);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    } catch (error) {
      setIsFavorited(previous);
      console.error("Error toggling favorite:", error);
    } finally {
      setFavoritePending(false);
    }
  };

  const favoriteLabel = isFavorited ? "Retirer des favoris" : "Ajouter aux favoris";

  return (
    <article className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-naya border border-black/10 bg-white pb-5 shadow-sm ${className}`}>
      <Link href={generateRecipeLink(recipe)} className="flex min-w-0 flex-1 flex-col">
        <div className="relative aspect-[4/3] overflow-hidden rounded-naya bg-naya-cream">
          {getRecipeImage(recipe) ? (
            <OptimizedImage src={getRecipeImage(recipe)!} alt={recipe.title} fill priority={priority} loading={priority ? "eager" : "lazy"} quality={90} sizes="(max-width: 640px) 100vw, 400px" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center bg-naya-cream px-6 text-center text-sm font-medium uppercase tracking-[0.16em] text-naya-green/60">
              Image à ajouter
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center px-6 pt-5 text-center sm:px-8">
          <p className="text-xs uppercase tracking-[0.18em] text-black/50">{recipe.country || "Afrique"}</p>
          <h3 className="mt-2 break-words font-serif text-xl leading-snug text-black group-hover:text-naya-ochre">{recipe.title}</h3>
          <p className="mt-2 flex w-full flex-wrap items-baseline justify-center gap-x-4 gap-y-1 text-sm text-black/60">
            <span>{recipe.prep_time} min</span>
            {nutrition && <strong className="min-w-0 text-right font-medium text-black">{nutrition.calories} kcal / portion</strong>}
          </p>
        </div>
      </Link>
      <button onClick={toggleFavorite} disabled={favoritePending} aria-pressed={isFavorited} aria-label={favoriteLabel} className="absolute right-3 top-3 rounded-full bg-white p-2 shadow hover:shadow-md transition-shadow disabled:cursor-wait"><Heart size={18} className={isFavorited ? "fill-naya-terracotta text-naya-terracotta" : "text-naya-text"} /></button>
      {showToast && <p role="status" className="absolute inset-x-3 top-14 rounded-md bg-naya-green p-2 text-center text-sm text-white">{isFavorited ? "Ajoutée aux favoris." : "Retirée des favoris."}</p>}
    </article>
  );
}
