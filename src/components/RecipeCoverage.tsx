"use client";
import Link from "next/link";
import NutritionCoverage from "@/components/NutritionCoverage";
import { useNutritionProfile } from "@/hooks/useNutritionProfile";

export default function RecipeCoverage({ portion }: { portion: { calories: number; proteins: number; carbs: number; lipids: number } }) {
  const { dailyNeeds, loading } = useNutritionProfile();
  if (loading) return null;
  if (!dailyNeeds) return <p className="mt-4 text-sm"><Link href="/profil" className="underline">Renseignez votre profil</Link> pour voir la part de vos besoins couverte.</p>;
  return <div className="mt-4"><NutritionCoverage portionNutrition={portion} dailyNeeds={dailyNeeds} /></div>;
}
