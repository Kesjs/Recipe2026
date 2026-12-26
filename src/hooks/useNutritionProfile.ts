import { useEffect, useState } from "react";
import type { UserNutritionProfile, DailyNutritionNeeds } from "@/lib/types";
import { calculateDailyNeeds } from "@/lib/nutrition";

export function useNutritionProfile() {
  const [profile, setProfile] = useState<UserNutritionProfile | null>(null);
  const [dailyNeeds, setDailyNeeds] = useState<DailyNutritionNeeds | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const { supabase } = await import("@/lib/supabase");
        if (!supabase) {
          setLoading(false);
          return;
        }

        const {
          data: { user },
        } = await supabase.auth.getUser();
        
        if (!user) {
          setLoading(false);
          return;
        }
        setIsAuthenticated(true);

        const { data, error } = await supabase
          .from("user_nutrition_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!error && data) {
          setProfile(data);
          const needs = calculateDailyNeeds(data);
          setDailyNeeds(needs);
        }
      } catch (error) {
        console.error("Error loading nutrition profile:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  return { profile, dailyNeeds, loading, isAuthenticated };
}
