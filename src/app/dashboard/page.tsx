"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RecipeCard from "@/components/RecipeCard";
import { BookOpen, Heart, TrendingUp, Plus } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [myRecipes, setMyRecipes] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
      <div className="min-h-screen bg-naya-cream">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-naya-text/60">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-naya-cream">
      <Navbar />

      <PageHeader
        title="Tableau de bord"
        description={`Bienvenue ${user?.user_metadata?.name || user?.email}`}
        action={
          <Link href="/recettes/creer">
            <Button variant="primary">
              <Plus className="w-4 h-4 mr-2" />
              Créer une recette
            </Button>
          </Link>
        }
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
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

        {/* Profil nutritionnel */}
        <Card className="p-6 bg-black text-white">
          <h2 className="font-serif text-2xl font-bold mb-2">Votre espace de recettes</h2>
          <p className="text-white/80 mb-4">Retrouvez vos créations et vos favoris au même endroit.</p>
          <Link href="/recettes"><Button variant="secondary">Explorer le catalogue</Button></Link>
        </Card>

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
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
