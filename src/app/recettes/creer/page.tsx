"use client";

import { getMeasurementsForIngredient } from "@/lib/local-measurements";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ArrowLeft, Globe, Zap, Flame, Loader2 } from "lucide-react";
import Link from "next/link";
import IngredientSelector from "@/components/IngredientSelector";
import SelectField from "@/components/SelectField";
import { calculatePerServing, DEFAULT_SERVINGS } from "@/lib/nutrition";
import type { Category, Ingredient, RecipeIngredient } from "@/lib/types";
import { generateRecipeLink } from "@/lib/recipe-links";
import { useToast } from "@/components/ToastContainer";
import Shell from "@/components/Shell";

interface IngredientRow {
  id: string;
  name: string;
  amount: string;
}

const COUNTRY_OPTIONS = ["Bénin", "Sénégal", "Côte d'Ivoire", "Cameroun", "Nigeria", "Ghana", "Mali", "Burkina Faso", "Togo", "Niger", "Guinée", "Congo", "Gabon", "Madagascar", "Maroc", "Algérie", "Tunisie", "Égypte", "Afrique du Sud", "France", "Italie", "Chine", "Japon", "Inde", "Mexique", "Brésil"];
const RECIPE_DRAFT_KEY = "naya-create-recipe-draft";

export default function CreateRecipePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [country, setCountry] = useState("Bénin");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [servings, setServings] = useState(String(DEFAULT_SERVINGS));
  const [foods, setFoods] = useState<Ingredient[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [foodsError, setFoodsError] = useState(false);
  const [ingredients, setIngredients] = useState<IngredientRow[]>([
    { id: "1", name: "", amount: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [countrySuggestionsOpen, setCountrySuggestionsOpen] = useState(false);
  const [draftReady, setDraftReady] = useState(false);

  useEffect(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(RECIPE_DRAFT_KEY) || "null");
      if (draft) {
        setTitle(draft.title || "");
        setDescription(draft.description || "");
        setCategory(draft.category || "");
        setPrepTime(draft.prepTime || "");
        setDifficulty(draft.difficulty || "");
        setCountry(draft.country || "Bénin");
        setImageUrl(draft.imageUrl || "");
        setInstructions(draft.instructions || "");
        setServings(draft.servings || String(DEFAULT_SERVINGS));
        if (Array.isArray(draft.ingredients) && draft.ingredients.length) setIngredients(draft.ingredients);
      }
    } catch (error) {
      console.warn("Impossible de restaurer le brouillon de recette", error);
    } finally {
      setDraftReady(true);
    }
  }, []);

  useEffect(() => {
    if (!draftReady) return;
    try {
      localStorage.setItem(RECIPE_DRAFT_KEY, JSON.stringify({ title, description, category, prepTime, difficulty, country, imageUrl, instructions, servings, ingredients }));
    } catch (error) {
      console.warn("Impossible de sauvegarder le brouillon de recette", error);
    }
  }, [draftReady, title, description, category, prepTime, difficulty, country, imageUrl, instructions, servings, ingredients]);

  useEffect(() => {
    async function checkAuth() {
      try {
        const { supabase } = await import("@/lib/supabase");
        if (!supabase) {
          router.push("/auth");
          return;
        }
        
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/auth");
        } else {
          // Afficher immédiatement le formulaire ; les aliments peuvent se charger ensuite.
          setIsAuthenticated(true);

          // Les aliments viennent de la base : une seule source de valeurs
          const [{ data, error }, { data: categoryData }] = await Promise.all([
            supabase.from("ingredients").select("*").order("name"),
            supabase.from("categories").select("id,name,title").neq("name", "Tout").order("title"),
          ]);
          if (error || !data) setFoodsError(true);
          else setFoods(data);
          setCategories(categoryData ?? []);
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        router.push("/auth");
      }
    }
    checkAuth();
  }, [router]);

  function addIngredient() {
    setIngredients([
      ...ingredients,
      { id: Date.now().toString(), name: "", amount: "" },
    ]);
  }

  function removeIngredient(id: string) {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter((ing) => ing.id !== id));
    }
  }

  function updateIngredient(id: string, field: "name" | "amount", value: string) {
    setIngredients(
      ingredients.map((ing) =>
        ing.id === id ? { ...ing, [field]: value } : ing
      )
    );
  }

  function handleImageFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("warning", "Choisissez un fichier image.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  const servingsCount = Number(servings);
  const validServings = Number.isInteger(servingsCount) && servingsCount >= 1 && servingsCount <= 20;

  // Lignes complètes : aliment connu et quantité positive
  const filledRows: RecipeIngredient[] = ingredients.flatMap((ing) => {
    const food = foods.find((f) => f.name === ing.name);
    const amount = parseFloat(ing.amount);
    if (!food || !(amount > 0)) return [];
    return [{ recipe_id: "", ingredient_id: food.id, amount_grams: amount, ingredients: food }];
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (!title || !description || !prepTime || !difficulty || !instructions) {
        showToast("warning", "Veuillez remplir tous les champs obligatoires");
        setLoading(false);
        return;
      }

      if (!validServings) {
        showToast("warning", "Le nombre de portions doit être compris entre 1 et 20");
        setLoading(false);
        return;
      }

      if (filledRows.length < 1) {
        showToast("warning", "Veuillez ajouter au moins un ingrédient");
        setLoading(false);
        return;
      }

      if (new Set(filledRows.map((r) => r.ingredient_id)).size !== filledRows.length) {
        showToast("warning", "Un même aliment figure deux fois. Regroupez les quantités.");
        setLoading(false);
        return;
      }

      const { supabase } = await import("@/lib/supabase");
      if (!supabase) {
        throw new Error("Supabase is not configured");
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("Vous devez être connecté pour créer une recette");
      }

      // Recette et ingrédients enregistrés en une seule transaction
      const { data: recipeId, error: recipeError } = await supabase.rpc("create_recipe_with_ingredients", {
        p_title: title,
        p_description: description,
        p_instructions: instructions,
        p_prep_time: parseInt(prepTime),
        p_difficulty: difficulty,
        p_country: country || "Bénin",
        p_category_id: category || null,
        p_image_url: imageUrl || null,
        p_servings: servingsCount,
        p_ingredients: filledRows.map((r) => ({ ingredient_id: r.ingredient_id, amount_grams: r.amount_grams })),
      });

      if (recipeError) throw recipeError;
      const recipe = { id: recipeId as string, title };

      // Succès - Toast et redirection rapide
      showToast("success", "🎉 Recette créée avec succès!");
      localStorage.removeItem(RECIPE_DRAFT_KEY);
      
      // Redirection après 300ms (permet au toast d'être visible)
      setTimeout(() => {
        const recipeLink = generateRecipeLink(recipe);
        router.push(recipeLink);
      }, 300);

    } catch (err: any) {
      showToast("error", err.message || "Une erreur est survenue");
      setLoading(false);
    }
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Shell title="Créer une recette">
      <main className="max-w-4xl mx-auto">
        <Link href="/dashboard" className="inline-flex items-center text-black/60 hover:text-naya-ochre mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Link>

        <div className="bg-white rounded-naya border border-black/10 p-8">
          <p className="text-black/60 mb-8">Partagez votre création culinaire avec la communauté Naya.</p>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-naya-green mb-2">
                Titre de la recette *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta focus:border-transparent text-naya-text placeholder-naya-text/40"
                placeholder="Ex: Amiwo au Poulet"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-naya-green mb-2">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta focus:border-transparent text-naya-text placeholder-naya-text/40 resize-none"
                placeholder="Décrivez votre recette en quelques mots..."
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <SelectField
                value={category}
                onChange={setCategory}
                label="Catégorie"
                placeholder="Sélectionner"
                options={categories.map((item) => ({ value: item.id, label: item.title || item.name, icon: <Globe className="w-4 h-4" />, color: "text-naya-green" }))}
              />

              <div>
                <label className="block text-sm font-medium text-naya-green mb-2">
                  Temps (min) *
                </label>
                <input
                  type="number"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta focus:border-transparent text-naya-text placeholder-naya-text/40"
                  placeholder="30"
                  required
                  min="1"
                />
              </div>

              <SelectField
                value={difficulty}
                onChange={setDifficulty}
                label="Difficulté *"
                placeholder="Sélectionner"
                required
                options={[
                  { value: "Facile", label: "Facile", icon: <Flame className="w-4 h-4" />, color: "text-[#b4471f]" },
                  { value: "Moyen", label: "Moyen", icon: <Flame className="w-4 h-4" />, color: "text-amber-600" },
                  { value: "Difficile", label: "Difficile", icon: <Flame className="w-4 h-4" />, color: "text-red-600" },
                ]}
              />
            </div>
            <div>
              <label htmlFor="servings" className="block text-sm font-medium text-naya-green mb-2">
                Nombre de portions *
              </label>
              <input
                id="servings"
                type="number"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta focus:border-transparent text-naya-text"
                required
                min="1"
                max="20"
                step="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-naya-green mb-2">
                URL de l&apos;image (optionnel)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => { setImageUrl(e.target.value); setImagePreviewError(false); }}
                className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta focus:border-transparent text-naya-text placeholder-naya-text/40"
                placeholder="https://example.com/image.jpg"
              />
              <label className="mt-3 flex cursor-pointer items-center justify-center rounded-naya border border-dashed border-naya-green/30 bg-white px-4 py-3 text-sm font-medium text-naya-green hover:border-naya-terracotta">
                Choisir une image depuis l&apos;appareil
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleImageFile(e.target.files?.[0])} />
              </label>
              {imageUrl && !imagePreviewError && (
                <div className="mt-4 overflow-hidden rounded-naya border border-naya-green/20 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt="Aperçu de la recette" className="aspect-[16/9] w-full object-cover" onError={() => setImagePreviewError(true)} />
                </div>
              )}
              {imagePreviewError && <p role="alert" className="mt-2 text-xs text-naya-terracotta">Cette image ne peut pas être prévisualisée avec cette adresse.</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-naya-green mb-2">
                Pays d&apos;origine *
              </label>
              <div className="relative">
                <input value={country} onChange={(e) => { setCountry(e.target.value); setCountrySuggestionsOpen(true); }} onFocus={() => setCountrySuggestionsOpen(true)} onBlur={() => setTimeout(() => setCountrySuggestionsOpen(false), 150)} placeholder="Tapez le pays…" className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta text-naya-text" required />
                {countrySuggestionsOpen && country.trim() && (
                  <div className="absolute z-20 mt-2 max-h-48 w-full overflow-auto rounded-naya border border-black/10 bg-white p-1 shadow-lg">
                    {COUNTRY_OPTIONS.filter((item) => item.toLowerCase().includes(country.toLowerCase())).map((item) => (
                      <button key={item} type="button" className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-naya-cream" onMouseDown={() => { setCountry(item); setCountrySuggestionsOpen(false); }}>{item}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-naya-green mb-2">
                Ingrédients * (pour toute la recette)
              </label>
              {foodsError && (
                <p role="alert" className="mb-3 text-sm text-naya-terracotta">
                  Impossible de charger la liste des aliments. Rechargez la page.
                </p>
              )}
              <div className="space-y-3">
                {ingredients.map((ing, index) => (
                  <div key={ing.id} className="flex flex-col gap-2 p-4 bg-naya-cream border border-naya-green/20 rounded-naya">
                    {/* Row 1: Ingredient selector */}
                    <div className="flex flex-col gap-3">
                      <div>
                        <label className="text-xs text-naya-text/60 font-medium mb-1 block">Aliment</label>
                        <IngredientSelector
                          value={ing.name}
                          onChange={(value) => updateIngredient(ing.id, "name", value)}
                          options={foods}
                          placeholder="Tapez un aliment : manioc, poisson…"
                        />
                      </div>
                      
                      {/* Amount input */}
                      <div className="flex flex-wrap items-end gap-2">
                        <div>
                          <label className="text-xs text-naya-text/60 font-medium mb-1 block">Quantité</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={ing.amount}
                              onChange={(e) => updateIngredient(ing.id, "amount", e.target.value)}
                              className="w-20 px-2.5 py-2.5 bg-white border border-naya-green/30 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta focus:border-transparent text-naya-text text-sm font-medium"
                              placeholder="Ex. 150"
                              min="0"
                              step="any"
                            />
                            <span className="text-naya-text/60 text-sm font-medium">g</span>
                          </div>
                        </div>
                        
                        {["50", "100", "200"].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => updateIngredient(ing.id, "amount", g)}
                            className={`px-3 py-2.5 rounded-naya border text-sm font-medium transition-colors ${ing.amount === g ? "bg-naya-green border-naya-terracotta text-white" : "bg-white border-naya-green/30 text-naya-text hover:border-naya-terracotta"}`}
                          >
                            {g} g
                          </button>
                        ))}

                        {(getMeasurementsForIngredient(ing.name) ?? []).map((m) => (
                          <button key={m.name} type="button" title={m.description} onClick={() => updateIngredient(ing.id, "amount", String(m.grams))} className="px-3 py-2.5 rounded-naya border border-naya-green/30 bg-white text-sm text-naya-text hover:border-naya-terracotta transition-colors">
                            {m.name} (≈ {m.grams} g)
                          </button>
                        ))}

                        {/* Delete button */}
                        {ingredients.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeIngredient(ing.id)}
                            className="p-2.5 text-naya-text/40 hover:text-naya-terracotta hover:bg-naya-terracotta/10 rounded-naya transition-colors"
                            title="Supprimer cet ingrédient"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Row 2: Nutritional info preview */}
                    {ing.name && ing.amount && (
                      <div className="flex items-center gap-3 pt-2 border-t border-naya-green/10">
                        {(() => {
                          const food = foods.find((f) => f.name === ing.name);
                          if (!food) return null;
                          const factor = parseFloat(ing.amount) / 100;
                          const calories = Math.round(food.calories_per_100g * factor);
                          const proteins = Math.round(food.proteins * factor * 10) / 10;
                          const carbs = Math.round(food.carbs * factor * 10) / 10;
                          const lipids = Math.round(food.lipids * factor * 10) / 10;
                          
                          return (
                            <>
                              <div className="text-xs flex-1">
                                <div className="font-semibold text-naya-terracotta">{calories} kcal</div>
                                <div className="text-naya-text/60 text-[11px]">
                                  Protéines {proteins} g · Glucides {carbs} g · Lipides {lipids} g
                                </div>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                ))}

                {/* Add ingredient button */}
                <button
                  type="button"
                  onClick={addIngredient}
                  className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-naya-green/30 bg-naya-cream text-naya-green hover:bg-white hover:border-naya-green font-semibold rounded-naya transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span>Ajouter un ingrédient</span>
                </button>
              </div>

              {/* Valeurs par portion */}
              {filledRows.length > 0 && validServings && (
                <div className="mt-5 p-4 bg-white border border-naya-green/20 rounded-naya">
                  <p className="text-xs text-naya-green font-semibold mb-3">Valeurs nutritionnelles par portion</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {(() => {
                      const totals = calculatePerServing(filledRows, servingsCount);

                      return (
                        <>
                          <div>
                            <div className="text-xs text-naya-text/60 font-medium">Calories</div>
                            <div className="text-xl font-black text-naya-terracotta">{totals.calories}</div>
                            <div className="text-[10px] text-naya-text/50">kcal</div>
                          </div>
                          <div>
                            <div className="text-xs text-naya-text/60 font-medium">Protéines</div>
                            <div className="text-xl font-black text-blue-600">{totals.proteins.toFixed(1)}</div>
                            <div className="text-[10px] text-naya-text/50">g</div>
                          </div>
                          <div>
                            <div className="text-xs text-naya-text/60 font-medium">Glucides</div>
                            <div className="text-xl font-black text-amber-600">{totals.carbs.toFixed(1)}</div>
                            <div className="text-[10px] text-naya-text/50">g</div>
                          </div>
                          <div>
                            <div className="text-xs text-naya-text/60 font-medium">Lipides</div>
                            <div className="text-xl font-black text-orange-600">{totals.lipids.toFixed(1)}</div>
                            <div className="text-[10px] text-naya-text/50">g</div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-naya-green mb-2">
                Instructions de préparation *
              </label>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                rows={8}
                className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta focus:border-transparent text-naya-text placeholder-naya-text/40 resize-none"
                placeholder="1. Première étape&#10;2. Deuxième étape&#10;3. Troisième étape"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-naya-green text-white font-semibold rounded-naya hover:bg-naya-green/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Création en cours...
                </>
              ) : (
                "Publier la recette"
              )}
            </button>

          </form>
        </div>
      </main>
    </Shell>
  );
}
