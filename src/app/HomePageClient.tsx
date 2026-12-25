import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import RecipeCard from "@/components/RecipeCard";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Heart, TrendingUp, Users, Award } from "lucide-react";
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
                Découvrez les recettes béninoises, composez votre assiette et calculez sa valeur nutritionnelle en temps réel.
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
        {/* Pourquoi Naya */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-naya-text mb-4">
              Pourquoi Naya ?
            </h2>
            <p className="text-naya-text/70 max-w-2xl mx-auto">
              La première plateforme qui combine recettes africaines authentiques et analyse nutritionnelle personnalisée.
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
                Plus de 30 recettes béninoises traditionnelles avec leurs valeurs nutritionnelles détaillées.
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
                Profil personnalisé
              </h3>
              <p className="text-naya-text/70">
                Obtenez vos besoins nutritionnels quotidiens selon votre profil et vos objectifs.
              </p>
            </Card>
          </div>
        </section>

        {/* Recettes à découvrir */}
        <section className="mb-16">
          <div className="flex justify-between items-end mb-8">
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
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </section>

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
                  Composez votre assiette
                </h3>
                <p className="text-naya-text/70">
                  Ajoutez les portions que vous souhaitez manger. L&apos;analyse nutritionnelle se met à jour automatiquement.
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
                  Visualisez la répartition des macronutriments et comparez avec vos besoins quotidiens.
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* Statistiques */}
        <section className="mb-16">
          <Card className="p-8 bg-gradient-to-br from-naya-green to-naya-green/90 text-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="font-serif text-4xl font-bold mb-2">30+</div>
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
              Prêt à composer votre première assiette ?
            </h2>
            <p className="text-naya-text/70 mb-6 max-w-xl mx-auto">
              Découvrez ce que contient vraiment votre repas et atteignez vos objectifs nutritionnels.
            </p>
            <Link href="/assiette">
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
