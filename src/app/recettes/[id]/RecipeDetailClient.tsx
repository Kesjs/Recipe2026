"use client";

import { useState, useMemo } from "react";
import { Clock, ArrowLeft, Flame, ChevronRight, Quote, Mic, Minus, Plus, AlertCircle, MapPin } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import OptimizedImage from "@/components/OptimizedImage";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { calculatePerServing, DEFAULT_SERVINGS } from "@/lib/nutrition";
import { Recipe, RecipeIngredient } from "@/lib/types";
import RecipeCoverage from "@/components/RecipeCoverage";
import CookingMode from "@/components/CookingMode";
import { getRecipeImage } from "@/lib/recipe-image";

interface RecipeDetailClientProps {
  initialRecipe: Recipe;
}

// ── Skeleton ────────────────────────────────────────────────────────────────
export function RecipeDetailSkeleton() {
  return (
    <div className="bg-naya-cream min-h-screen animate-pulse">
      <Navbar />
      {/* Image placeholder */}
      <div className="w-full h-[400px] sm:h-[500px] md:h-[600px] bg-naya-green/20" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 pb-24">
        {/* Title card */}
        <div className="bg-white rounded-naya p-8 shadow-sm -mt-20 relative z-10 mb-16">
          <div className="h-4 bg-naya-green/20 rounded-naya w-24 mb-6" />
          <div className="h-10 bg-naya-green/20 rounded-naya w-3/4 mb-4" />
          <div className="h-6 bg-naya-green/20 rounded-naya w-1/4" />
        </div>
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left */}
          <div className="lg:w-[60%] space-y-4">
            <div className="h-6 bg-naya-green/20 rounded-naya w-40 mb-8" />
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex justify-between py-4 border-b border-naya-green/10">
                <div className="h-5 bg-naya-green/20 rounded-naya w-32" />
                <div className="h-5 bg-naya-green/20 rounded-naya w-16" />
              </div>
            ))}
            <div className="h-6 bg-naya-green/20 rounded-naya w-40 mt-10 mb-6" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-10 h-10 bg-naya-green/20 rounded-full shrink-0" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-4 bg-naya-green/20 rounded-naya w-full" />
                  <div className="h-4 bg-naya-green/20 rounded-naya w-4/5" />
                </div>
              </div>
            ))}
          </div>
          {/* Sidebar */}
          <div className="lg:w-[40%] space-y-6">
            <div className="bg-white rounded-naya p-8 shadow-sm">
              <div className="w-40 h-40 bg-naya-green/20 rounded-full mx-auto mb-6" />
              <div className="grid grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="space-y-2 text-center">
                    <div className="h-6 bg-naya-green/20 rounded-naya mx-auto w-12" />
                    <div className="h-3 bg-naya-green/20 rounded-naya mx-auto w-16" />
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-naya-green/10 rounded-naya h-40" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface RecipeDetailClientProps {
  initialRecipe: Recipe;
}

const NutritionDoughnut = ({ calories, protein, carbs, fat }: { calories: number; protein: number; carbs: number; fat: number }) => {
  const total = protein + carbs + fat;
  const proteinDash = total > 0 ? (protein / total) * 100 : 0;
  const fatDash = total > 0 ? (fat / total) * 100 : 0;
  
  return (
    <div className="relative w-36 h-36 sm:w-44 sm:h-44 mx-auto mb-8">
      <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f4f4f5" strokeWidth="3" />
        <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#7D9D8A" strokeWidth="3" strokeDasharray={`${proteinDash} ${100 - proteinDash}`} strokeDashoffset="0" />
        <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f59e0b" strokeWidth="3" strokeDasharray={`${fatDash} ${100 - fatDash}`} strokeDashoffset={-proteinDash} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl sm:text-4xl font-black text-[#18181b] tracking-tighter">{calories}</span>
        <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-[#a1a1aa]">Calories</span>
      </div>
    </div>
  );
};

export default function RecipeDetailClient({ initialRecipe }: RecipeDetailClientProps) {
  const baseServings = initialRecipe?.servings || DEFAULT_SERVINGS;
  const [servings, setServings] = useState(baseServings);
  const [cookingMode, setCookingMode] = useState(false);
  const recipe = initialRecipe;

  const nutrition = useMemo(() => {
    if (!recipe.recipe_ingredients || recipe.recipe_ingredients.length === 0) {
      return null;
    }
    return calculatePerServing(recipe.recipe_ingredients, baseServings);
  }, [recipe.recipe_ingredients, baseServings]);

  const instructions = useMemo(() => {
    if (!recipe.instructions) return [];
    return recipe.instructions.split('\n').filter((step: string) => step.trim());
  }, [recipe.instructions]);

  if (!recipe) {
    return (
      <div className="min-h-screen bg-naya-cream flex items-center justify-center">
        <div className="text-center p-8">
          <AlertCircle className="w-16 h-16 text-naya-terracotta mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-naya-green mb-2">Recette non trouvée</h1>
          <p className="text-naya-text/70 mb-6">Cette recette n&apos;existe pas ou a été supprimée.</p>
          <Link 
            href="/recettes" 
            className="inline-block bg-naya-green hover:bg-naya-green/90 text-white px-6 py-3 rounded-naya font-semibold transition-colors"
          >
            Retour aux recettes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white font-sans text-black min-h-screen">
      <Navbar />

      {/* Mode Cuisine — plein écran */}
      {cookingMode && (
        <CookingMode
          title={recipe.title}
          steps={instructions}
          onClose={() => setCookingMode(false)}
        />
      )}
      <main id="main-content">
        <header className="border-b border-black/10 bg-white pb-10 pt-10 sm:pb-14 sm:pt-14">
          {getRecipeImage(recipe) && (
            <div className="relative mx-auto aspect-[4/3] w-[calc(100%-2rem)] max-w-4xl overflow-hidden rounded-naya bg-naya-cream">
              <OptimizedImage src={getRecipeImage(recipe)!} alt={recipe.title} fill priority loading="eager" quality={90} sizes="(max-width: 640px) 100vw, 896px" className="object-contain" />
            </div>
          )}
        <div className="mt-8 w-full">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-20">
            <div className="bg-white p-6 sm:p-8 md:p-12 border-b border-black/15">
              {recipe.categories && (
                <div className="flex flex-wrap gap-2 mb-4 sm:mb-6">
                    <span className="px-3 py-1.5 bg-naya-cream text-naya-ochre text-[10px] sm:text-xs font-black tracking-[0.15em] uppercase rounded-full">
                    {recipe.categories.name}
                  </span>
                </div>
              )}
              
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 sm:gap-8">
                <div className="flex-1">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-black tracking-tight leading-tight mb-4 sm:mb-6">
                    {recipe.title}
                  </h1>
                  <div className="flex flex-wrap gap-6 sm:gap-8 md:gap-12 border-t border-naya-green/10 pt-4 sm:pt-6">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-naya-text/60 font-bold mb-1">Préparation</span>
                      <span className="text-xl sm:text-2xl font-black text-naya-green">{recipe.prep_time}<span className="text-sm ml-1 text-naya-text/60">min</span></span>
                    </div>
                    {recipe.difficulty && (
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-naya-text/60 font-bold mb-1">Difficulté</span>
                        <span className="text-xl sm:text-2xl font-black text-naya-green">{recipe.difficulty}</span>
                      </div>
                    )}
                    {recipe.country && (
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-naya-text/60 font-bold mb-1">Origine</span>
                        <span className="flex items-center gap-1.5 text-xl sm:text-2xl font-black text-naya-green">
                          <MapPin className="w-4 h-4 text-naya-terracotta shrink-0" aria-hidden="true" />
                          {recipe.country}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <button 
                  onClick={() => setCookingMode(true)}
                  disabled={instructions.length === 0}
                  className="bg-black hover:bg-naya-ochre text-white px-6 sm:px-8 py-3 sm:py-4 rounded-naya font-semibold transition-all flex items-center gap-2 sm:gap-3 group disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                  aria-label="Commencer la préparation de cette recette"
                >
                  Lancer la recette
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="h-10 sm:h-16" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
        <div className="flex flex-col lg:flex-row gap-8 sm:gap-12 lg:gap-16">
          {/* Left Column: Ingredients and Prep */}
          <section className="lg:w-[60%]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-4 pb-4 sm:pb-6 border-b border-black">
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-naya-green mb-2">Ingrédients</h2>
                <p className="text-sm sm:text-base text-naya-text/70 font-medium">Ajustez les quantités selon vos convives.</p>
              </div>
              
              <div className="flex items-center gap-3 sm:gap-4 bg-white p-2 rounded-naya border border-black/15">
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-naya-text/60 pl-3 sm:pl-4">Portions</span>
                <div className="flex items-center gap-1 sm:gap-2">
                  <button 
                    onClick={() => setServings(Math.max(1, servings - 1))}
                    aria-label="Réduire le nombre de portions"
                    className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full bg-naya-cream text-naya-terracotta hover:bg-naya-terracotta/10 transition-all border-2 border-naya-green/10 shadow-sm active:scale-95"
                  >
                    <Minus className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <div className="bg-naya-cream px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-naya-green/10 min-w-[3rem] sm:min-w-[3.5rem] text-center">
                    <span className="text-lg sm:text-xl font-black tabular-nums text-naya-green">{servings}</span>
                  </div>
                  <button 
                    onClick={() => setServings(Math.min(20, servings + 1))}
                    aria-label="Augmenter le nombre de portions"
                    className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full bg-naya-cream text-naya-terracotta hover:bg-naya-terracotta/10 transition-all border-2 border-naya-green/10 shadow-sm active:scale-95"
                  >
                    <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-0 mb-12 sm:mb-16">
              {recipe.recipe_ingredients && recipe.recipe_ingredients.length > 0 ? (
                recipe.recipe_ingredients.map((ri: RecipeIngredient) => (
                  <div key={ri.ingredient_id} className="group flex items-center justify-between py-4 sm:py-5 px-4 -mx-4 sm:px-6 sm:-mx-6 hover:bg-white hover:shadow-sm border-b border-naya-green/10 transition-all rounded-naya">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-transparent group-hover:bg-naya-terracotta transition-colors" />
                      <span className="text-base sm:text-lg md:text-xl text-naya-text/80 group-hover:text-naya-green font-medium transition-colors">{ri.ingredients.name}</span>
                    </div>
                    <span className="text-lg sm:text-xl md:text-2xl font-black text-naya-green group-hover:text-naya-terracotta transition-colors tabular-nums">
                      {Math.round(ri.amount_grams * servings / baseServings)} <span className="text-xs uppercase text-naya-text/60 font-bold ml-1">g</span>
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-naya-text/60">
                  Aucun ingrédient disponible
                </div>
              )}
            </div>

            <div className="pb-4 sm:pb-6 border-b border-black mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-naya-green">Préparation</h2>
            </div>
            <ol className="space-y-6 sm:space-y-8">
              {instructions.length > 0 ? (
                instructions.map((step, index) => (
                  <li key={index} className="flex gap-4 sm:gap-6 group">
                    <span className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-white border border-naya-green/20 text-naya-green rounded-full flex items-center justify-center font-black text-base sm:text-lg shadow-sm group-hover:bg-naya-terracotta group-hover:text-white group-hover:border-naya-terracotta transition-all">
                      {index + 1}
                    </span>
                    <p className="text-base sm:text-lg md:text-xl text-naya-text/80 leading-relaxed pt-1.5 sm:pt-2">{step}</p>
                  </li>
                ))
              ) : (
                <div className="text-center py-8 text-naya-text/60">
                  Aucune instruction disponible
                </div>
              )}
            </ol>
          </section>

          {/* Sidebar */}
          <aside className="lg:w-[40%] space-y-6 sm:space-y-8">
            {/* Macro Profile */}
            {nutrition && (
              <div className="bg-white p-6 sm:p-8 rounded-naya shadow-sm border border-naya-green/10">
                <div className="text-center mb-6 sm:mb-8">
                  <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] text-naya-text/60 mb-2">Profil nutritionnel</h3>
                  <p className="text-xs sm:text-sm font-bold text-naya-text/60">Valeurs par portion</p>
                  <p className="mt-2 text-[11px] leading-relaxed text-naya-text/55">Estimations calculées à partir des ingrédients et quantités renseignés.</p>
                </div>
                
                <RecipeCoverage portion={nutrition} />

                <NutritionDoughnut 
                  calories={nutrition.calories} 
                  protein={nutrition.proteins} 
                  carbs={nutrition.carbs} 
                  fat={nutrition.lipids} 
                />

                <div className="grid grid-cols-3 gap-4 sm:gap-6">
                  <div className="text-center">
                    <span className="block text-lg sm:text-xl md:text-2xl font-black text-naya-green">{nutrition.proteins}g</span>
                    <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.15em] text-blue-600">Protéines</span>
                  </div>
                  <div className="text-center">
                    <span className="block text-lg sm:text-xl md:text-2xl font-black text-naya-green">{nutrition.lipids}g</span>
                    <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.15em] text-orange-600">Lipides</span>
                  </div>
                  <div className="text-center">
                    <span className="block text-lg sm:text-xl md:text-2xl font-black text-naya-green">{nutrition.carbs}g</span>
                    <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.15em] text-amber-600">Glucides</span>
                  </div>
                </div>
              </div>
            )}

            {recipe.description && (
              <div className="bg-naya-green/5 p-6 sm:p-8 rounded-naya border-l-4 sm:border-l-[12px] border-naya-terracotta relative overflow-hidden">
                <Quote className="absolute -right-4 -top-4 sm:-right-6 sm:-top-6 w-20 h-20 sm:w-32 sm:h-32 text-naya-green/5" aria-hidden="true" />
                
                <div className="relative z-10">
                  <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-naya-terracotta rounded-full flex items-center justify-center text-white shadow-md">
                      <Quote className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                    </div>
                    <h4 className="text-xs sm:text-xs font-black uppercase tracking-[0.15em] text-naya-green">À propos</h4>
                  </div>
                  
                  <p className="text-naya-text text-base sm:text-lg md:text-xl leading-relaxed">
                    {recipe.description}
                  </p>
                </div>
              </div>
            )}

            {/* Immersive Studio */}
              <div className="bg-black p-6 sm:p-8 rounded-naya relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-naya-terracotta/20 to-transparent" />
              
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/10 rounded-full flex items-center justify-center mb-4 sm:mb-6 border border-white/20">
                  <Mic className="w-6 h-6 sm:w-8 sm:h-8 text-naya-terracotta" aria-hidden="true" />
                </div>
                <h4 className="text-white text-lg sm:text-xl font-black uppercase tracking-tight mb-2">Mode Cuisine</h4>
                <p className="text-white/80 text-xs sm:text-sm mb-4 sm:mb-6 leading-relaxed max-w-xs">Activez le guidage étape par étape pour cuisiner mains libres.</p>
                <button 
                  onClick={() => setCookingMode(true)}
                  disabled={instructions.length === 0}
                    className="w-full bg-white hover:bg-naya-ochre hover:text-white text-black font-semibold py-3 sm:py-4 px-6 sm:px-8 rounded-naya transition-all flex items-center justify-center gap-2 sm:gap-3 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                  aria-label="Démarrer le mode cuisine étape par étape"
                >
                  Démarrer le mode cuisine
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
}
