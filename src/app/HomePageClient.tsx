import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Heart, TrendingUp, Users, Award } from "lucide-react";
import type { Recipe } from "@/lib/types";
import FAQ from "@/components/nutrition/FAQ";

export default function HomePageClient({ initialRecipes }: { initialRecipes: Recipe[] }) {
  const heroImage = "https://images.unsplash.com/photo-1665334217407-6688e6941a47?auto=format&fit=crop&fm=jpg&q=85&w=1400";
  const withImage = initialRecipes.filter((r) => r.image_url);
  const featured = withImage.slice(0, 7);
  const leadRecipe = featured[0];
  const secondaryRecipes = featured.slice(1, 7);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-white text-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight">
                La cuisine africaine, racontée et partagée
              </h1>
              <p className="mt-6 text-lg text-black/70">
                Découvrez des recettes africaines, leur histoire et leurs apports nutritionnels par portion.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/recettes">
                  <Button variant="primary">Découvrir les recettes</Button>
                </Link>
              </div>
            </div>
            <div className="block">
              <div className="relative">
                <Image
                  src={heroImage}
                  alt="Plat ouest-africain servi avec du riz et des accompagnements"
                  width={600}
                  height={600}
                  unoptimized
                  priority
                  className="rounded-naya shadow-2xl object-cover aspect-[4/3] md:aspect-square"
                />
                <p className="absolute bottom-3 right-3 rounded bg-black/65 px-2 py-1 text-[10px] text-white/80">Photo : Keesha&apos;s Kitchen / Unsplash</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-naya-text mb-4">
              Une cuisine à découvrir
            </h2>
            <p className="text-naya-text/70 max-w-2xl mx-auto">
              Naya Cuisine rassemble des recettes africaines et explique simplement leur composition nutritionnelle.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 text-center">
              <div className="w-16 h-16 bg-naya-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-naya-green" />
              </div>
              <h3 className="font-serif text-xl font-bold text-naya-text mb-2">
                Recettes authentiques
              </h3>
              <p className="text-naya-text/70">
                Des recettes africaines sélectionnées et documentées.
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="w-16 h-16 bg-naya-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-naya-green" />
              </div>
              <h3 className="font-serif text-xl font-bold text-naya-text mb-2">
                Analyse en temps réel
              </h3>
              <p className="text-naya-text/70">
                Calculez instantanément les calories, protéines, glucides et lipides de vos repas.
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="w-16 h-16 bg-naya-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-naya-green" />
              </div>
              <h3 className="font-serif text-xl font-bold text-naya-text mb-2">
                Une culture vivante
              </h3>
              <p className="text-naya-text/70">
                Chaque plat est présenté avec son origine et son histoire lorsqu&apos;elle est documentée.
              </p>
            </Card>
          </div>
        </section>

        {/* Recettes à découvrir */}
        <section className="mb-16">
          <div className="flex flex-wrap justify-between items-end gap-4 mb-8 border-b border-black/15 pb-5">
            <div>
              <h2 className="font-serif text-3xl font-bold text-naya-text">
                Recettes béninoises
              </h2>
              <p className="text-naya-text/70 mt-2">
                Découvrez la richesse de la cuisine du Bénin
              </p>
            </div>
            <Link href="/recettes">
              <Button variant="text">Tout voir →</Button>
            </Link>
          </div>
          
          {leadRecipe && (
            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6 mb-6">
              <Link href={`/recettes/${leadRecipe.id}`} className="group relative min-h-[420px] overflow-hidden rounded-naya bg-black text-white">
                <Image src={leadRecipe.image_url!} alt={leadRecipe.title} fill priority unoptimized sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                  <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/70">À découvrir</p>
                  <h3 className="max-w-xl font-serif text-3xl md:text-4xl font-bold">{leadRecipe.title}</h3>
                  <p className="mt-3 text-sm text-white/80">{leadRecipe.country || "Afrique"} · {leadRecipe.prep_time} min · {leadRecipe.servings || 1} portion{(leadRecipe.servings || 1) > 1 ? "s" : ""}</p>
                </div>
              </Link>
              <div className="grid grid-cols-2 gap-4">
                {secondaryRecipes.slice(0, 4).map((recipe) => (
                  <Link key={recipe.id} href={`/recettes/${recipe.id}`} className="group border-b border-black/15 pb-3">
                    <div className="relative aspect-square overflow-hidden rounded-naya bg-naya-cream">
                      <Image src={recipe.image_url!} alt={recipe.title} fill unoptimized sizes="(max-width: 1024px) 50vw, 20vw" className="object-cover transition duration-500 group-hover:scale-105" />
                    </div>
                    <p className="mt-3 text-xs uppercase tracking-[0.12em] text-black/50">{recipe.country || "Afrique"}</p>
                    <h3 className="mt-1 font-serif text-lg leading-tight text-black group-hover:text-naya-ochre">{recipe.title}</h3>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        <FAQ />

        {/* Comment ça marche */}
        <section className="mb-16">
          <Card className="p-8">
            <h2 className="font-serif text-3xl font-bold text-naya-text mb-8 text-center">
              Comment ça fonctionne
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <div className="w-12 h-12 bg-naya-green text-white rounded-naya flex items-center justify-center font-bold text-xl mb-4">
                  1
                </div>
                <h3 className="font-serif text-xl font-bold text-naya-text mb-2">
                  Choisissez vos plats
                </h3>
                <p className="text-naya-text/70">
                  Parcourez le catalogue de recettes béninoises authentiques avec leurs photos et descriptions.
                </p>
              </div>
              <div>
                <div className="w-12 h-12 bg-naya-green text-white rounded-naya flex items-center justify-center font-bold text-xl mb-4">
                  2
                </div>
                <h3 className="font-serif text-xl font-bold text-naya-text mb-2">
                  Comprenez le calcul
                </h3>
                <p className="text-naya-text/70">
                  Les valeurs sont calculées à partir des quantités d&apos;ingrédients et du nombre de portions.
                </p>
              </div>
              <div>
                <div className="w-12 h-12 bg-naya-green text-white rounded-naya flex items-center justify-center font-bold text-xl mb-4">
                  3
                </div>
                <h3 className="font-serif text-xl font-bold text-naya-text mb-2">
                  Analysez la nutrition
                </h3>
                <p className="text-naya-text/70">
                  Retrouvez les calories, protéines, glucides et lipides par portion.
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* Statistiques */}
        <section className="mb-16">
          <Card className="p-8 bg-black text-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="font-serif text-4xl font-bold mb-2">28</div>
                <div className="text-white/80 text-sm">Recettes</div>
              </div>
              <div>
                <div className="font-serif text-4xl font-bold mb-2">150+</div>
                <div className="text-white/80 text-sm">Aliments</div>
              </div>
              <div>
                <div className="font-serif text-4xl font-bold mb-2">100%</div>
                <div className="text-white/80 text-sm">Authentique</div>
              </div>
              <div>
                <div className="font-serif text-4xl font-bold mb-2">0€</div>
                <div className="text-white/80 text-sm">Gratuit</div>
              </div>
            </div>
          </Card>
        </section>

        {/* CTA Final */}
        <section className="text-center py-12">
          <Card className="p-12 bg-naya-cream border-2 border-naya-green">
            <div className="w-16 h-16 bg-naya-green rounded-full flex items-center justify-center mx-auto mb-6">
              <Award className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-serif text-3xl font-bold text-naya-text mb-4">
              Une recette vous attend
            </h2>
            <p className="text-naya-text/70 mb-6 max-w-xl mx-auto">
              Explorez le catalogue et découvrez les saveurs africaines.
            </p>
            <Link href="/recettes">
              <Button variant="primary" className="text-lg px-8 py-4">
                Commencer maintenant
              </Button>
            </Link>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}
