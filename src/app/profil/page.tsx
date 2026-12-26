"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Activity, Target, Save, Loader2 } from "lucide-react";
import Shell from "@/components/Shell";
import { calculateDailyNeeds } from "@/lib/nutrition";
import type { DailyNutritionNeeds } from "@/lib/types";
import { useToast } from "@/components/ToastContainer";
import type { ActivityLevel, Goal, Gender, UserNutritionProfile } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [dailyNeeds, setDailyNeeds] = useState<DailyNutritionNeeds | null>(null);

  const [age, setAge] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | "">("");
  const [goal, setGoal] = useState<Goal | "">("");

  useEffect(() => {
    async function checkAuthAndLoadProfile() {
      try {
        const { supabase } = await import("@/lib/supabase");
        if (!supabase) {
          router.push("/auth");
          return;
        }

        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          router.push("/auth");
          return;
        }

        setIsAuthenticated(true);

        // Charger le profil nutritionnel existant
        const { data: profile, error } = await supabase
          .from("user_nutrition_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (profile) {
          setAge(profile.age.toString());
          setGender(profile.gender);
          setWeight(profile.weight_kg.toString());
          setHeight(profile.height_cm.toString());
          setActivityLevel(profile.activity_level);
          setGoal(profile.goal);
          setDailyNeeds(calculateDailyNeeds(profile));
        }

        setLoading(false);
      } catch (error) {
        console.error("Error loading profile:", error);
        router.push("/auth");
      }
    }

    checkAuthAndLoadProfile();
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      if (!age || !gender || !weight || !height || !activityLevel || !goal) {
        showToast("warning", "Veuillez remplir tous les champs");
        setSaving(false);
        return;
      }

      const { supabase } = await import("@/lib/supabase");
      if (!supabase) throw new Error("Supabase non configuré");

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const profileData = {
        user_id: user.id,
        age: parseInt(age),
        gender,
        weight_kg: parseFloat(weight),
        height_cm: parseFloat(height),
        activity_level: activityLevel,
        goal,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("user_nutrition_profiles")
        .upsert(profileData, { onConflict: "user_id" });

      if (error) throw error;

      showToast("success", "✅ Profil nutritionnel enregistré !");
      setDailyNeeds(calculateDailyNeeds(profileData as any));
    } catch (err: any) {
      showToast("error", err.message || "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  }

  if (!isAuthenticated || loading) {
    return (
      <div className="min-h-screen bg-naya-cream flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-naya-terracotta animate-spin" />
      </div>
    );
  }

  return (
    <Shell title="Profil nutritionnel">
        <div className="mx-auto max-w-3xl">
        {dailyNeeds && (
          <div className="mb-6 rounded-naya border border-naya-green/15 bg-white p-6 shadow-sm">
            <p className="mb-4 text-sm font-semibold text-naya-green">Mes besoins quotidiens estimés</p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[["Calories", `${dailyNeeds.calories} kcal`], ["Protéines", `${dailyNeeds.proteins} g`], ["Glucides", `${dailyNeeds.carbs} g`], ["Lipides", `${dailyNeeds.lipids} g`]].map(([label, value]) => (
                <div key={label} className="rounded-naya bg-naya-cream p-4"><p className="text-xs text-naya-text/60">{label}</p><p className="mt-1 text-xl font-bold text-naya-green">{value}</p></div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-naya border border-naya-green/10 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-6 h-6 text-naya-terracotta" />
            <h1 className="text-3xl font-bold text-naya-green">
              Mon profil nutritionnel
            </h1>
          </div>
          <p className="text-naya-text/70 mb-8">
            Configurez vos informations pour obtenir des recommandations personnalisées
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-naya-green mb-2">
                  Âge (années) *
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  min="10"
                  max="120"
                  className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta text-naya-text"
                  placeholder="30"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-naya-green mb-2">
                  Sexe *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta text-naya-text"
                  required
                >
                  <option value="">Sélectionner</option>
                  <option value="male">Homme</option>
                  <option value="female">Femme</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-naya-green mb-2">
                  Poids (kg) *
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  min="30"
                  max="300"
                  step="0.1"
                  className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta text-naya-text"
                  placeholder="70"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-naya-green mb-2">
                  Taille (cm) *
                </label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  min="100"
                  max="250"
                  step="0.1"
                  className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta text-naya-text"
                  placeholder="175"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-naya-green mb-2 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Niveau d&apos;activité *
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta text-naya-text"
                required
              >
                <option value="">Sélectionner</option>
                <option value="sedentary">Sédentaire (peu ou pas d&apos;exercice)</option>
                <option value="light">Légèrement actif (1-3 jours/semaine)</option>
                <option value="moderate">Modérément actif (3-5 jours/semaine)</option>
                <option value="active">Très actif (6-7 jours/semaine)</option>
                <option value="very_active">Extrêmement actif (2x par jour, travail physique)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-naya-green mb-2 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Objectif *
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as Goal)}
                className="w-full px-4 py-3 bg-naya-cream border border-naya-green/20 rounded-naya focus:outline-none focus:ring-2 focus:ring-naya-terracotta text-naya-text"
                required
              >
                <option value="">Sélectionner</option>
                <option value="lose_weight">Perdre du poids (-0.5 kg/semaine)</option>
                <option value="maintain">Maintenir mon poids</option>
                <option value="gain_weight">Prendre du poids (+0.5 kg/semaine)</option>
              </select>
            </div>

            <div className="bg-naya-green/5 border border-naya-green/20 rounded-naya p-4">
              <p className="text-sm text-naya-text/80">
                <strong>Note :</strong> Ces calculs sont des estimations basées sur la formule de
                Mifflin-St Jeor. Consultez un professionnel de santé pour un suivi personnalisé.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-4 bg-naya-green text-white font-semibold rounded-naya hover:bg-naya-green/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Enregistrer mon profil
                </>
              )}
            </button>
          </form>
        </div>
        </div>
    </Shell>
  );
}
