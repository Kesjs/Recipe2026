"use client";

import { TrendingUp, AlertCircle } from "lucide-react";
import Link from "next/link";
import { calculateCoveragePercentage } from "@/lib/nutrition";
import type { DailyNutritionNeeds } from "@/lib/types";

interface NutritionCoverageProps {
  portionNutrition: {
    calories: number;
    proteins: number;
    carbs: number;
    lipids: number;
  };
  dailyNeeds: DailyNutritionNeeds;
}

export default function NutritionCoverage({ portionNutrition, dailyNeeds }: NutritionCoverageProps) {
  const coverage = calculateCoveragePercentage(portionNutrition, dailyNeeds);

  const getProgressColor = (percentage: number) => {
    if (percentage < 20) return "bg-blue-500";
    if (percentage < 40) return "bg-emerald-500";
    if (percentage < 60) return "bg-yellow-500";
    if (percentage < 80) return "bg-orange-500";
    return "bg-red-500";
  };

  const nutrients = [
    { name: "Calories", value: coverage.calories, unit: "kcal" },
    { name: "Protéines", value: coverage.proteins, unit: "g" },
    { name: "Glucides", value: coverage.carbs, unit: "g" },
    { name: "Lipides", value: coverage.lipids, unit: "g" },
  ];

  return (
    <div className="bg-gradient-to-br from-emerald-50 to-blue-50 rounded-xl p-6 border border-emerald-200">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-emerald-600" />
        <h3 className="text-lg font-bold text-slate-900">
          Couverture de vos besoins
        </h3>
      </div>

      <p className="text-sm text-slate-600 mb-6">
        Cette portion couvre une partie de vos besoins nutritionnels quotidiens :
      </p>

      <div className="space-y-4">
        {nutrients.map((nutrient) => (
          <div key={nutrient.name}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-700">{nutrient.name}</span>
              <span className="text-sm font-bold text-slate-900">{nutrient.value}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${getProgressColor(nutrient.value)}`}
                style={{ width: `${Math.min(nutrient.value, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-emerald-200">
        <div className="flex items-start gap-2 text-xs text-slate-600">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
          <p>
            Basé sur votre profil nutritionnel. 
            <Link href="/profil" className="text-emerald-600 hover:text-emerald-700 font-medium ml-1 underline">
              Modifier mon profil
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
