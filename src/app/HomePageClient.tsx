import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import RecipeCard from "@/components/RecipeCard";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import type { Recipe } from "@/lib/types";

export default function HomePageClient({ initialRecipes }: { initialRecipes: Recipe[] }) {
  const withImage = initialRecipes.filter((r) => r.image_url);
  const featured = withImage.slice(0, 6);

  return (
    <div className="min-h-screen bg-naya-cream">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-naya-green text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight">
                Mangez mieux, vivez mieux
              </h1>
              <p className="mt-6 text-lg text-white/90">
                Découvrez les recettes béninoises, composez votre assiette et calculez sa valeur nutritionnelle.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/assiette">
                  <Button variant="primary">Composer mon assiette</Button>
                </Link>
                <Link href="/recettes">
                  <Button variant="secondary">Voir les recettes</Button>
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              {featured[0] && (
                <Image
                  src={featured[0].image_url!}
                  alt={featured[0].title}
                  width={600}
                  height={600}
                  className="rounded-naya shadow-2xl object-cover aspect-square"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Recettes à découvrir */}
        <section className="mb-16">
          <h2 className="font-serif text-3xl font-bold text-naya-text mb-8">
            Recettes béninoises
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/recettes">
              <Button variant="text">Voir toutes les recettes →</Button>
            </Link>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className="mb-16">
          <Card className="p-8">
            <h2 className="font-serif text-3xl font-bold text-naya-text mb-6">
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
                  Parcourez le catalogue de recettes béninoises authentiques.
                </p>
              </div>
              <div>
                <div className="w-12 h-12 bg-naya-green text-white rounded-naya flex items-center justify-center font-bold text-xl mb-4">
                  2
                </div>
                <h3 className="font-serif text-xl font-bold text-naya-text mb-2">
                  Composez votre assiette
                </h3>
                <p className="text-naya-text/70">
                  Ajoutez les portions que vous souhaitez manger.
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
                  Visualisez calories, protéines, glucides et lipides instantanément.
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* CTA */}
        <section className="text-center py-12">
          <h2 className="font-serif text-3xl font-bold text-naya-text mb-4">
            Prêt à composer votre première assiette ?
          </h2>
          <p className="text-naya-text/70 mb-6">
            Découvrez ce que contient vraiment votre repas.
          </p>
          <Link href="/assiette">
            <Button variant="primary">Commencer maintenant</Button>
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
