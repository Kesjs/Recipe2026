"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { useNutritionProfile } from "@/hooks/useNutritionProfile";
import { generateRecipeLink } from "@/lib/recipe-links";
import { calculatePerServing } from "@/lib/nutrition";

const SELECT = "id,title,image_url,servings,prep_time,recipe_ingredients(recipe_id,ingredient_id,amount_grams,ingredients(*))";

export default function Dashboard() {
  const { dailyNeeds, loading: profileLoading } = useNutritionProfile();
  const [data, setData] = useState<{ mine: any[]; favorites: any[]; admin: boolean; userId: string } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");

  useEffect(() => {
    (async () => {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) throw new Error();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return void (window.location.href = "/auth");
      const [mine, favorites, admin] = await Promise.all([
        supabase.from("recipes").select(SELECT).eq("created_by", user.id).order("created_at", { ascending: false }),
        supabase.from("favorites").select(`recipe_id,recipes(${SELECT})`).eq("user_id", user.id),
        supabase.rpc("is_admin"),
      ]);
      if (mine.error || favorites.error) throw new Error();
      setData({ userId: user.id, admin: admin.data === true, mine: mine.data ?? [], favorites: (favorites.data ?? []).map((f: any) => f.recipes).filter(Boolean) });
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

  const list = (kind: "mine" | "favorites", title: string, empty: string) => (
    <section className="mt-12">
      <h2 className="border-b border-[#1f2a1f]/25 pb-2 font-serif text-2xl">{title}</h2>
      {data![kind].length === 0 && <p className="py-5 text-[#56604f]">{empty}</p>}
      <ul>
        {data![kind].map((r) => (
          <li key={r.id} className="flex items-center gap-4 border-b border-[#1f2a1f]/15 py-3">
            {r.image_url ? <img src={r.image_url} alt="" className="h-16 w-16 object-cover" /> : <span className="h-16 w-16 bg-[#e5dccb]" />}
            <Link href={generateRecipeLink(r)} className="min-w-0 flex-1">
              <span className="block font-semibold">{r.title}</span>
              <span className="text-sm text-[#56604f]">{calculatePerServing(r.recipe_ingredients, r.servings).calories} kcal par portion · {r.prep_time} min</span>
            </Link>
            <button onClick={() => (pending === kind + r.id ? remove(kind, r.id) : setPending(kind + r.id))} className="text-sm text-[#9a3412] underline">
              {pending === kind + r.id ? "Confirmer" : "Retirer"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <Shell title="Mon espace" admin={data?.admin}>
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
      {!data ? !error && <p>Chargement…</p> : (
        <>
          <dl className="grid gap-px bg-[#1f2a1f]/20 sm:grid-cols-3">
            {[["Mes recettes", data.mine.length], ["Favoris", data.favorites.length], ["Besoin quotidien", dailyNeeds ? `${dailyNeeds.calories} kcal` : "—"]].map(([label, value]) => (
              <div key={label} className="bg-[#fffaf0] p-5"><dt className="text-sm">{label}</dt><dd className="mt-1 font-serif text-3xl">{value}</dd></div>
            ))}
          </dl>
          {!profileLoading && !dailyNeeds && <p className="mt-4"><Link href="/profil" className="underline">Renseignez votre profil</Link> pour connaître vos besoins.</p>}
          {list("mine", "Mes recettes", "Vous n’avez pas encore publié de recette.")}
          {list("favorites", "Mes favoris", "Aucun favori pour le moment.")}
        </>
      )}
    </Shell>
  );
}
