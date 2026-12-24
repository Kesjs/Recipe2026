"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { PlusCircle, Utensils, BookOpen, Heart, Flame, Search, Eye, Trash2 } from "lucide-react";
import { useNutritionProfile } from "@/hooks/useNutritionProfile";
import { generateRecipeLink } from "@/lib/recipe-links";
import { calculatePerServing } from "@/lib/nutrition";

const SELECT = "id,title,image_url,servings,prep_time,recipe_ingredients(recipe_id,ingredient_id,amount_grams,ingredients(*))";

export default function Dashboard() {
  const { dailyNeeds, loading: profileLoading } = useNutritionProfile();
  const [data, setData] = useState<{ mine: any[]; favorites: any[]; userId: string } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");
  const [tab, setTab] = useState<"mine" | "favorites">("mine");
  const [query, setQuery] = useState("");

  useEffect(() => {
    (async () => {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) throw new Error();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return void (window.location.href = "/auth");
      const [mine, favorites] = await Promise.all([
        supabase.from("recipes").select(SELECT).eq("created_by", user.id).order("created_at", { ascending: false }),
        supabase.from("favorites").select(`recipe_id,recipes(${SELECT})`).eq("user_id", user.id),
      ]);
      if (mine.error || favorites.error) throw new Error();
      setData({ userId: user.id, mine: mine.data ?? [], favorites: (favorites.data ?? []).map((f: any) => f.recipes).filter(Boolean) });
    })().catch(() => setError("Impossible de charger votre espace. Rechargez la page."));
  }, []);

  async function remove(kind: "mine" | "favorites", id: string) {
    const { supabase } = await import("@/lib/supabase");
    if (!supabase || !data) return;
    const res = kind === "mine"
      ? await supabase.from("recipes").delete().eq("id", id)
      : await supabase.from("favorites").delete().eq("recipe_id", id).eq("user_id", data.userId);
    if (res.error) return setError("La suppression a échoué.");
    setData({ ...data, [kind]: data[kind].filter((r) => r.id !== id) });
    setPending("");
  }

  const primary = "inline-flex min-h-11 items-center gap-2 rounded-md bg-[#b4471f] px-4 text-sm font-semibold text-white hover:bg-[#953a19]";
  const secondary = "inline-flex min-h-11 items-center gap-2 rounded-md border border-[#1f2a1f]/25 bg-[#fffaf0] px-4 text-sm font-semibold hover:border-[#1f2a1f]";
  const shown = data ? data[tab].filter((r) => r.title.toLowerCase().includes(query.toLowerCase())) : [];

  return (
    <Shell title="Vue d’ensemble" actions={<>
      <Link href="/assiette" className={secondary}><Utensils size={17} />Composer</Link>
      <Link href="/recettes/creer" className={primary}><PlusCircle size={17} />Nouvelle recette</Link>
    </>}>
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
      {!data ? !error && <p>Chargement…</p> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {([["Mes recettes", data.mine.length, BookOpen], ["Favoris", data.favorites.length, Heart], ["Besoin quotidien", dailyNeeds ? `${dailyNeeds.calories} kcal` : "À calculer", Flame]] as const).map(([label, value, Icon]) => (
              <div key={label} className="flex items-center justify-between rounded-md border border-[#1f2a1f]/15 bg-[#fffaf0] p-5">
                <div><p className="text-sm text-[#56604f]">{label}</p><p className="mt-1 font-serif text-3xl">{value}</p></div>
                <Icon className="text-[#b4471f]" />
              </div>
            ))}
          </div>

          <section className="rounded-md bg-[#173a2a] p-6 text-[#f6f1e7]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl">Mes besoins du jour</h2>
              <Link href="/profil" className="rounded-md border border-white/40 px-4 py-2 text-sm font-semibold">{dailyNeeds ? "Modifier mon profil" : "Renseigner mon profil"}</Link>
            </div>
            {dailyNeeds ? (
              <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                {([["Protéines", dailyNeeds.proteins], ["Glucides", dailyNeeds.carbs], ["Lipides", dailyNeeds.lipids]] as const).map(([l, v]) => (
                  <div key={l} className="border-t border-white/25 pt-2"><dt className="text-sm">{l}</dt><dd className="font-serif text-3xl">{v} g</dd></div>
                ))}
              </dl>
            ) : !profileLoading && <p className="mt-3 text-sm">Âge, poids, taille et activité suffisent pour estimer vos besoins.</p>}
          </section>

          <section className="rounded-md border border-[#1f2a1f]/15 bg-[#fffaf0] p-5">
            <div className="flex flex-wrap items-center gap-3">
              <div role="group" aria-label="Liste affichée" className="flex rounded-md border border-[#1f2a1f]/25 p-1">
                {([["mine", "Mes recettes"], ["favorites", "Favoris"]] as const).map(([k, l]) => (
                  <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} className="rounded px-4 py-2 text-sm aria-pressed:bg-[#173a2a] aria-pressed:text-white">{l}</button>
                ))}
              </div>
              <label className="ml-auto flex items-center gap-2 rounded-md border border-[#1f2a1f]/25 bg-white px-3">
                <Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher" aria-label="Rechercher une recette" className="min-h-11 bg-transparent text-sm outline-none" />
              </label>
            </div>
            {shown.length === 0 && (
              <div className="py-12 text-center">
                <p className="mb-4 text-[#56604f]">{query ? "Aucun résultat." : tab === "mine" ? "Vous n’avez pas encore publié de recette." : "Aucun favori pour le moment."}</p>
                {!query && <Link href={tab === "mine" ? "/recettes/creer" : "/recettes"} className={primary}>{tab === "mine" ? "Créer ma première recette" : "Parcourir le catalogue"}</Link>}
              </div>
            )}
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((r) => (
                <li key={r.id} className="overflow-hidden rounded-md border border-[#1f2a1f]/15 bg-white">
                  {r.image_url ? <img src={r.image_url} alt="" className="aspect-[16/10] w-full object-cover" /> : <div className="aspect-[16/10] bg-[#e5dccb]" />}
                  <div className="p-4">
                    <p className="font-serif text-lg">{r.title}</p>
                    <p className="text-sm text-[#56604f]">{calculatePerServing(r.recipe_ingredients, r.servings).calories} kcal par portion · {r.prep_time} min</p>
                    <div className="mt-3 flex gap-2">
                      <Link href={generateRecipeLink(r)} className={secondary}><Eye size={16} />Voir</Link>
                      <button onClick={() => (pending === tab + r.id ? remove(tab, r.id) : setPending(tab + r.id))} className={`${secondary} text-[#9a3412]`}><Trash2 size={16} />{pending === tab + r.id ? "Confirmer" : tab === "mine" ? "Supprimer" : "Retirer"}</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </Shell>
  );
}
