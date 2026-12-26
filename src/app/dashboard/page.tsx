"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Shell from "@/components/Shell";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RecipeCard from "@/components/RecipeCard";
import { BookOpen, Heart } from "lucide-react";
import { useNutritionProfile } from "@/hooks/useNutritionProfile";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [myRecipes, setMyRecipes] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { dailyNeeds, loading: profileLoading } = useNutritionProfile();

  useEffect(() => {
    async function loadData() {
      try {
        const { supabase } = await import("@/lib/supabase");
        if (!supabase) return;

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/auth");
          return;
        }
        setUser(user);

        const [myRecipesRes, favoritesRes] = await Promise.all([
          supabase
            .from("recipes")
            .select("*, recipe_ingredients(*, ingredients(*))")
            .eq("created_by", user.id)
            .order("created_at", { ascending: false })
            .limit(6),
          supabase
            .from("favorites")
            .select("recipe_id, recipes(*, recipe_ingredients(*, ingredients(*)))")
            .eq("user_id", user.id)
            .limit(6),
        ]);

        setMyRecipes(myRecipesRes.data || []);
        setFavorites(
          (favoritesRes.data || []).map((f: any) => f.recipes).filter(Boolean)
        );
      } catch (error) {
        console.error("Error loading dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  if (loading) {
    return (
      <Shell title="Tableau de bord">
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-naya-text/60">Chargement...</p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell title="Vue d’ensemble">
      <div className="mb-8">
        <p className="text-sm text-black/60">Bienvenue {user?.user_metadata?.name || user?.email}</p>
      </div>
      <main className="space-y-10">
        <section>
          {profileLoading ? null : dailyNeeds ? (
            <Card className="p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-serif text-2xl font-bold text-naya-text">Mes besoins nutritionnels</h2><p className="mt-1 text-sm text-naya-text/60">Votre estimation quotidienne selon votre profil.</p></div>
                <Link href="/profil"><Button variant="secondary">Modifier mon profil</Button></Link>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[["Calories", `${dailyNeeds.calories} kcal`], ["Protéines", `${dailyNeeds.proteins} g`], ["Glucides", `${dailyNeeds.carbs} g`], ["Lipides", `${dailyNeeds.lipids} g`]].map(([label, value]) => <div key={label} className="rounded-naya bg-naya-cream p-4"><p className="text-xs text-naya-text/60">{label}</p><p className="mt-1 text-xl font-bold text-naya-green">{value}</p></div>)}
              </div>
            </Card>
          ) : (
            <Card className="flex flex-wrap items-center justify-between gap-4 border border-naya-terracotta/20 bg-naya-terracotta/5 p-6"><div><h2 className="font-serif text-2xl font-bold text-naya-text">Votre profil nutritionnel</h2><p className="mt-1 text-sm text-naya-text/60">Créez votre profil pour connaître vos besoins quotidiens.</p></div><Link href="/profil"><Button variant="primary">Créer mon profil</Button></Link></Card>
          )}
        </section>

        {/* Statistiques */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-naya-text/60 mb-1">Mes recettes</p>
                <p className="text-3xl font-serif font-bold text-naya-text">
                  {myRecipes.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-naya-green/10 rounded-naya flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-naya-green" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-naya-text/60 mb-1">Favoris</p>
                <p className="text-3xl font-serif font-bold text-naya-text">
                  {favorites.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-naya-terracotta/10 rounded-naya flex items-center justify-center">
                <Heart className="w-6 h-6 text-naya-terracotta" />
              </div>
            </div>
          </Card>

        </div>

        {/* Mes recettes */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-serif text-2xl font-bold text-naya-text">
              Mes recettes
            </h2>
            <Link href="/recettes/creer">
              <Button variant="text">Créer une recette →</Button>
            </Link>
          </div>
          {myRecipes.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-naya-text/60 mb-4">
                Vous n&apos;avez pas encore créé de recette
              </p>
              <Link href="/recettes/creer">
                <Button variant="primary">Créer ma première recette</Button>
              </Link>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {myRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </section>

        {/* Favoris */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-serif text-2xl font-bold text-naya-text">
              Mes favoris
            </h2>
            <Link href="/recettes">
              <Button variant="text">Découvrir des recettes →</Button>
            </Link>
          </div>
          {favorites.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-naya-text/60 mb-4">
                Vous n&apos;avez pas encore de favoris
              </p>
              <Link href="/recettes">
                <Button variant="primary">Découvrir les recettes</Button>
              </Link>
            </Card>
          ) : (
            <div className={`grid gap-6 sm:grid-cols-2 ${favorites.length < 3 ? "lg:grid-cols-2" : "lg:grid-cols-3"}`}>
              {favorites.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} onFavoriteChange={(recipeId, favorited) => { if (!favorited) setFavorites((current) => current.filter((item) => item.id !== recipeId)); }} />
              ))}
            </div>
          )}
        </section>
      </main>
    </Shell>
  );
}
