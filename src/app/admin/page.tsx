"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Shell from "@/components/Shell";
import { BookOpen, Boxes, FolderKanban, ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const FIELDS = [["name", "Nom"], ["calories_per_100g", "kcal / 100 g"], ["proteins", "Protéines"], ["carbs", "Glucides"], ["lipids", "Lipides"]] as const;
const EMPTY: Record<string, string> = { id: "", name: "", calories_per_100g: "", proteins: "", carbs: "", lipids: "" };

export default function Admin() {
  const router = useRouter();
  const [foods, setFoods] = useState<any[]>([]);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState("");

  const load = useCallback(async () => {
    const { supabase } = await import("@/lib/supabase");
    if (!supabase) return;
    const [f, r] = await Promise.all([
      supabase.from("ingredients").select("*,recipe_ingredients(count)").order("name"),
      supabase.from("recipes").select("id,title").order("title"),
    ]);
    if (f.error || r.error) return setMessage("Chargement impossible.");
    setFoods(f.data);
    setRecipes(r.data);
    const c = await supabase.from("categories").select("id,name,title").order("title");
    setCategories(c.data ?? []);
  }, []);
  useEffect(() => {
    (async () => {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) return router.push("/auth");
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || (await supabase.rpc("is_admin")).data !== true) {
        router.push("/dashboard");
        return;
      }
      load();
    })();
  }, [load, router]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { supabase } = await import("@/lib/supabase");
    if (!supabase) return;
    const row = { name: form.name.trim(), calories_per_100g: Number(form.calories_per_100g), proteins: Number(form.proteins), carbs: Number(form.carbs), lipids: Number(form.lipids) };
    const { error } = form.id ? await supabase.from("ingredients").update(row).eq("id", form.id) : await supabase.from("ingredients").insert(row);
    if (error) return setMessage("Enregistrement refusé : " + error.message);
    setForm(EMPTY);
    setMessage("Aliment enregistré.");
    load();
  }

  async function rename(table: "categories" | "recipes", id: string, title: string) {
    if (!title.trim()) return;
    const { supabase } = await import("@/lib/supabase");
    const { error } = await supabase!.from(table).update({ title: title.trim() }).eq("id", id);
    setMessage(error ? "Modification refusée : " + error.message : "Titre enregistré.");
    load();
  }

  async function addCategory(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("title") as HTMLInputElement;
    const title = input.value.trim();
    const { supabase } = await import("@/lib/supabase");
    const { error } = await supabase!.from("categories").insert({ title, name: title.toLowerCase().replace(/\s+/g, "-") });
    setMessage(error ? "Ajout refusé : " + error.message : "Catégorie ajoutée.");
    input.value = "";
    load();
  }

  async function remove(table: "ingredients" | "recipes", id: string) {
    if (pending !== id) return setPending(id);
    const { supabase } = await import("@/lib/supabase");
    const { error } = await supabase!.from(table).delete().eq("id", id);
    setMessage(error ? "Suppression refusée : " + error.message : "Élément supprimé.");
    load();
  }

  const metrics: Array<[string, number, LucideIcon, string]> = [
    ["Recettes publiées", recipes.length, BookOpen, "#173a2a"],
    ["Aliments référencés", foods.length, Boxes, "#9a3412"],
    ["Catégories actives", categories.length, FolderKanban, "#56604f"],
  ];

  return (
    <Shell title="Administration" admin>
      <div className="mx-auto max-w-7xl space-y-10">
        <section className="flex flex-col justify-between gap-5 border-b border-[#1f2a1f]/15 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9a3412]">Espace de gestion</p>
            <h2 className="font-serif text-4xl tracking-tight text-[#1f2a1f]">Piloter Naya Cuisine</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#1f2a1f]/60">Gérez les contenus qui alimentent le catalogue public et gardez une vue claire sur la plateforme.</p>
          </div>
          <p role="status" className="text-sm text-[#1f2a1f]/60">{message}</p>
        </section>

        <section className="grid gap-4 sm:grid-cols-3" aria-label="Résumé de l’administration">
          {metrics.map(([label, value, Icon, color]) => (
            <div key={String(label)} className="rounded-naya border border-[#1f2a1f]/10 bg-white p-5 shadow-[0_10px_30px_rgba(31,42,31,0.05)]">
              <div className="flex items-start justify-between gap-4"><div><p className="text-sm text-[#1f2a1f]/55">{label}</p><p className="mt-3 font-serif text-4xl font-bold text-[#1f2a1f]">{value}</p></div><span className="rounded-naya p-3" style={{ backgroundColor: `${color}12`, color: String(color) }}><Icon size={21} /></span></div>
            </div>
          ))}
        </section>

        <section id="recettes" className="rounded-naya border border-[#1f2a1f]/10 bg-white p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a3412]">Contenu éditorial</p><h2 className="mt-1 font-serif text-2xl">Recettes récentes</h2></div><a href="#aliments" className="inline-flex items-center gap-2 text-sm font-semibold text-[#173a2a]">Gérer les aliments <ArrowUpRight size={16} /></a></div>
          {recipes.length === 0 ? <p className="py-8 text-center text-sm text-[#1f2a1f]/55">Aucune recette à afficher.</p> : <div className="divide-y divide-[#1f2a1f]/10">{recipes.slice(0, 6).map((r) => <div key={r.id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"><div className="min-w-0"><p className="truncate font-semibold">{r.title}</p><p className="mt-1 text-xs text-[#1f2a1f]/50">Recette publiée dans le catalogue</p></div><button type="button" className="shrink-0 text-sm text-[#9a3412] underline" onClick={() => remove("recipes", r.id)}>{pending === r.id ? "Confirmer" : "Supprimer"}</button></div>)}</div>}
        </section>

        <section id="aliments" className="scroll-mt-24">
          <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a3412]">Base nutritionnelle</p><h2 className="mt-1 font-serif text-2xl">Ajouter un aliment</h2></div></div>
          <form onSubmit={save} className="grid gap-3 rounded-naya border border-[#1f2a1f]/10 bg-[#fffaf0] p-5 sm:grid-cols-6">
        {FIELDS.map(([key, label]) => (
          <label key={key} className="text-sm">{label}
            <input required value={form[key]} type={key === "name" ? "text" : "number"} min="0" step="any" onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="mt-1 w-full border border-[#1f2a1f]/30 bg-white px-2 py-2" />
          </label>
        ))}
        <button className="self-end bg-[#173a2a] px-4 py-2 text-white">{form.id ? "Modifier" : "Ajouter"}</button>
          </form>
        </section>

      <section className="scroll-mt-24"><h2 className="font-serif text-2xl">Aliments ({foods.length})</h2>
      <div className="max-h-96 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead><tr>{FIELDS.map(([k, l]) => <th key={k} className="p-2">{l}</th>)}<th /></tr></thead>
          <tbody>
            {foods.map((f) => {
              const used = f.recipe_ingredients?.[0]?.count ?? 0;
              return (
                <tr key={f.id} className="border-t border-[#1f2a1f]/15">
                  {FIELDS.map(([k]) => <td key={k} className="p-2">{f[k]}</td>)}
                  <td className="whitespace-nowrap p-2 text-right">
                    <button className="underline" onClick={() => setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, String(f[k])])))}>Modifier</button>{" "}
                    {used ? <span className="text-[#56604f]">utilisé ({used})</span> : <button className="text-[#9a3412] underline" onClick={() => remove("ingredients", f.id)}>{pending === f.id ? "Confirmer" : "Supprimer"}</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      </section><section><h2 className="mt-10 font-serif text-2xl">Recettes ({recipes.length})</h2>
      <ul>
        {recipes.map((r) => (
          <li key={r.id} className="flex justify-between border-t border-[#1f2a1f]/15 py-2">
            <input aria-label="Titre de la recette" defaultValue={r.title} onBlur={(e) => e.target.value !== r.title && rename("recipes", r.id, e.target.value)} className="min-w-0 flex-1 bg-transparent" />
            <button className="text-sm text-[#9a3412] underline" onClick={() => remove("recipes", r.id)}>{pending === r.id ? "Confirmer" : "Supprimer"}</button>
          </li>
        ))}
      </ul>

      </section><section id="categories" className="scroll-mt-24"><h2 className="mt-10 font-serif text-2xl">Catégories</h2>
      {categories.map((c) => (
        <input key={c.id} aria-label="Nom de la catégorie" defaultValue={c.title} onBlur={(e) => e.target.value !== c.title && rename("categories", c.id, e.target.value)} className="block w-full border-b border-[#1f2a1f]/15 bg-transparent py-2" />
      ))}
      <form onSubmit={addCategory} className="mt-3 flex gap-2">
        <input name="title" required placeholder="Nouvelle catégorie" className="border border-[#1f2a1f]/30 px-2 py-2" />
        <button className="bg-[#173a2a] px-4 text-white">Ajouter</button>
      </form></section></div>
    </Shell>
  );
}
