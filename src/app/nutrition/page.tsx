"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import FoodDictionary from "@/components/nutrition/FoodDictionary";
import { useState } from "react";
import { useNutritionProfile } from "@/hooks/useNutritionProfile";

export default function NutritionPage() {
  const { dailyNeeds, loading } = useNutritionProfile();
  const [search, setSearch] = useState("");

  return (
    <div className="min-h-screen bg-naya-cream">
      <Navbar />
      
      <PageHeader
        title="Nutrition"
        description="Calculez vos besoins quotidiens et composez des repas équilibrés"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Besoins quotidiens */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-serif font-bold text-naya-text mb-4">
            Vos besoins quotidiens
          </h2>
          
          {loading ? (
            <p className="text-naya-text/60">Chargement...</p>
          ) : dailyNeeds ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                {[
                  { label: "Calories", value: `${dailyNeeds.calories} kcal`, color: "text-naya-green" },
                  { label: "Protéines", value: `${dailyNeeds.proteins} g`, color: "text-blue-600" },
                  { label: "Glucides", value: `${dailyNeeds.carbs} g`, color: "text-amber-600" },
                  { label: "Lipides", value: `${dailyNeeds.lipids} g`, color: "text-purple-600" },
                ].map(({ label, value, color }) => (
                  <div key={label}>
                    <p className="text-sm text-naya-text/60 mb-1">{label}</p>
                    <p className={`text-2xl font-serif font-bold ${color}`}>{value}</p>
                  </div>
                ))}
              </div>
              <Link href="/assiette">
                <Button variant="primary">Composer mon assiette</Button>
              </Link>
            </>
          ) : (
            <div>
              <p className="text-naya-text/70 mb-4">
                Renseignez votre profil pour calculer vos besoins personnalisés.
              </p>
              <Link href="/profil">
                <Button variant="secondary">Créer mon profil</Button>
              </Link>
            </div>
          )}

          <p className="text-sm text-naya-text/50 mt-6">
            Besoins estimés avec la formule de Mifflin-St Jeor. Cette estimation ne remplace pas un avis médical.
          </p>
        </Card>

        {/* Dictionnaire des aliments */}
        <FoodDictionary searchTerm={search} setSearchTerm={setSearch} />
      </main>

      <Footer />
    </div>
  );
}
