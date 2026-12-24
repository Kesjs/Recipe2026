import Link from "next/link";
import Navbar from "@/components/Navbar";
import RecipeCard from "@/components/RecipeCard";
import Footer from "@/components/Footer";
import { generateRecipeLink } from "@/lib/recipe-links";
import type { Recipe } from "@/lib/types";

export default function HomePageClient({ initialRecipes }: { initialRecipes: Recipe[] }) {
  const withImage = initialRecipes.filter((r) => r.image_url);
  // Photo principale : un plat salé béninois, sans le logo d'un autre site
  const lead = withImage.find((r) => /amiwo/i.test(r.title)) ?? withImage.find((r) => !/^d[eéèê]gu/i.test(r.title));
  const rest = withImage.filter((r) => r.id !== lead?.id && !/^d[eéèê]gu/i.test(r.title));
  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#1f2a1f]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pt-28">
        <section className="grid items-center gap-10 border-b border-[#1f2a1f]/25 pb-14 md:grid-cols-2">
          <div>
            <h1 className="font-serif text-5xl leading-tight md:text-7xl">Que vaut votre assiette ?</h1>
            <p className="mt-5 max-w-md text-lg text-[#56604f]">Composez un repas béninois et voyez ses calories, ses protéines et la part de vos besoins qu’il couvre.</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link href="/assiette" className="bg-[#b4471f] px-6 py-3 font-semibold text-white">Composer mon assiette</Link>
              <Link href="/recettes" className="underline">Voir les recettes</Link>
            </div>
          </div>
          {lead && (
            <Link href={generateRecipeLink(lead)}>
              <img src={lead.image_url!} alt={lead.title} className="mx-auto aspect-square w-full max-w-md rounded-xl object-cover" />
              <p className="mt-2 font-serif text-xl">{lead.title}</p>
            </Link>
          )}
        </section>

        <section className="py-14">
          <h2 className="font-serif text-3xl">À cuisiner</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.slice(0, 6).map((r) => <RecipeCard key={r.id} recipe={r} />)}
          </div>
        </section>

        <section className="grid gap-8 border-t border-[#1f2a1f]/25 py-14 md:grid-cols-3">
          <h2 className="font-serif text-3xl">Comment on calcule</h2>
          <p className="md:col-span-2 text-lg">Pour chaque aliment, la quantité en grammes est multipliée par sa valeur pour 100 g. Les résultats sont additionnés, puis divisés par le nombre de portions. C’est une estimation : elle ne remplace pas un avis médical.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
