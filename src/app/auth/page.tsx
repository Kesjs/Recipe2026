"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import WelcomeScreen from "@/components/WelcomeScreen";

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; name?: string }>({});
  const [welcome, setWelcome] = useState<"ready" | "confirm" | null>(null);

  // Si déjà connecté → rediriger vers dashboard sans passer par le middleware
  useEffect(() => {
    async function checkSession() {
      try {
        const { supabase } = await import("@/lib/supabase");
        if (!supabase) {
          console.error("[Auth] Supabase not configured");
          return;
        }

        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error("[Auth] Error getting session:", error.message);
          return;
        }

        if (session) {
          console.log("[Auth] User already authenticated, redirecting to dashboard");
          const params = new URLSearchParams(window.location.search);
          const redirectTo = params.get("redirect") || "/dashboard";
          // Don't redirect if we're already being redirected
          if (!window.location.href.includes(redirectTo)) {
            window.location.href = redirectTo;
          }
        }
      } catch (err) {
        console.error("[Auth] Session check error:", err);
      }
    }
    checkSession();
  }, []);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const errors: { email?: string; password?: string; name?: string } = {};

    if (!email) {
      errors.email = "L'email est requis";
    } else if (!validateEmail(email)) {
      errors.email = "Format d'email invalide";
    }

    if (!password) {
      errors.password = "Le mot de passe est requis";
    } else if (password.length < 6) {
      errors.password = "Le mot de passe doit contenir au moins 6 caractères";
    }

    if (!isLogin && !name) {
      errors.name = "Le nom est requis";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) {
        throw new Error("Service indisponible. Réessayez plus tard.");
      }

      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          if (error.message.includes("Invalid login credentials")) {
            throw new Error("Email ou mot de passe incorrect");
          }
          throw error;
        }

        console.log("[Auth] Sign in successful, user:", data.user?.email);
        setSuccess("Connexion réussie !");

        // Vérifier que la session est bien définie côté client
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData.session) {
          console.warn("[Auth] Session not available after sign in, waiting...");
          // Attendre que la session soit propagée
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        const params = new URLSearchParams(window.location.search);
        const redirectTo = params.get("redirect") || "/dashboard";

        console.log("[Auth] Redirecting to:", redirectTo);

        // Attendre puis rediriger
        setTimeout(() => {
          console.log("[Auth] Performing redirect...");
          // Forcer un hard reload pour que le middleware relise les cookies
          window.location.href = redirectTo;
        }, 1500);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name },
          },
        });

        if (error) {
          if (error.message.includes("already registered")) {
            throw new Error("Cet email est déjà utilisé");
          }
          throw error;
        }

        // Si session immédiate (email confirm désactivé) → rediriger direct
        if (data.session) {
          console.log("[Auth] Account created with immediate session");
          setWelcome("ready");
          setTimeout(() => {
            console.log("[Auth] Redirecting to dashboard...");
            // Forcer rechargement sans cache
            window.location.href = "/dashboard";
          }, 2000);
        } else {
          setWelcome("confirm");
        }
      }
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  if (welcome) {
    return (
      <WelcomeScreen
        name={name}
        email={email}
        needsConfirmation={welcome === "confirm"}
        onBackToLogin={() => {
          setWelcome(null);
          setIsLogin(true);
          setPassword("");
        }}
      />
    );
  }

  const fields = [
    ...(isLogin ? [] : [{ id: "name", label: "Nom complet", type: "text", auto: "name", value: name, set: setName, err: fieldErrors.name }]),
    { id: "email", label: "Adresse e-mail", type: "email", auto: "email", value: email, set: setEmail, err: fieldErrors.email },
    { id: "password", label: "Mot de passe", type: showPassword ? "text" : "password", auto: isLogin ? "current-password" : "new-password", value: password, set: setPassword, err: fieldErrors.password },
  ];

  return (
    <div className="grid min-h-screen bg-[#f6f1e7] text-[#1f2a1f] md:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-[#173a2a] p-12 text-[#f6f1e7] md:flex">
        <Link href="/" className="font-serif text-3xl">Naya Cuisine</Link>
        <p className="max-w-md font-serif text-5xl leading-tight">La cuisine de chez nous, avec ses chiffres.</p>
        <p className="border-t border-white/30 pt-4">Recettes, favoris et besoins nutritionnels au même endroit.</p>
      </aside>
      <main className="flex items-center justify-center px-6 py-10">
        <form onSubmit={handleSubmit} noValidate className="w-full max-w-sm">
          <Link href="/" className="font-serif text-2xl md:hidden">Naya Cuisine</Link>
          <h1 className="mt-6 font-serif text-4xl">{isLogin ? "Connexion" : "Créer un compte"}</h1>
          {error && <p role="alert" className="mt-4 border-l-4 border-[#b4471f] pl-3">{error}</p>}
          {success && <p role="status" className="mt-4 border-l-4 border-[#173a2a] pl-3">{success}</p>}
          {fields.map((f) => (
            <div key={f.id} className="mt-5">
              <label htmlFor={f.id} className="text-sm font-semibold">{f.label}</label>
              <div className="flex border-b-2 border-[#1f2a1f]/40 focus-within:border-[#b4471f]">
                <input id={f.id} type={f.type} autoComplete={f.auto} value={f.value} onChange={(e) => f.set(e.target.value)} aria-invalid={!!f.err} className="w-full bg-transparent py-2 outline-none" />
                {f.id === "password" && (
                  <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                )}
              </div>
              {f.err && <p className="mt-1 text-sm text-[#9a3412]">{f.err}</p>}
            </div>
          ))}
          {!isLogin && <p className="mt-2 text-sm text-[#56604f]">Au moins 6 caractères.</p>}
          {isLogin && <Link href="/auth/reset-password" className="mt-3 inline-block text-sm underline">Mot de passe oublié ?</Link>}
          <button disabled={loading} className="mt-7 w-full bg-[#b4471f] py-3 font-semibold text-white disabled:opacity-60">
            {loading ? "Patientez…" : isLogin ? "Se connecter" : "Créer mon compte"}
          </button>
          <button type="button" onClick={() => { setIsLogin(!isLogin); setError(""); setFieldErrors({}); }} className="mt-5 text-sm underline">
            {isLogin ? "Pas encore de compte ? S’inscrire" : "Déjà inscrit ? Se connecter"}
          </button>
        </form>
      </main>
    </div>
  );
}
