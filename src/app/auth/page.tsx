"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getPostLoginPath } from "@/lib/auth-routing";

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

  useEffect(() => {
    async function checkSession() {
      try {
        const { supabase } = await import("@/lib/supabase");
        if (!supabase) return;
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          router.push(await getPostLoginPath(supabase));
        }
      } catch (err) {
        console.error("Session check error:", err);
      }
    }
    checkSession();
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) {
        throw new Error("Service indisponible");
      }

      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push(await getPostLoginPath(supabase));
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name },
          },
        });
        if (error) throw error;
        setSuccess("Compte créé! Vérifiez votre email pour confirmer.");
      }
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-naya-cream text-naya-text">
      <main className="grid min-h-[100dvh] lg:grid-cols-[minmax(0,1.05fr)_minmax(460px,0.95fr)]">
        <section
          className="relative flex min-h-[360px] items-end overflow-hidden px-7 py-8 text-white sm:px-12 sm:py-10 lg:min-h-[100dvh] lg:items-stretch"
          style={{ backgroundImage: "url('/images/amiwo-au-poulet.jpg')", backgroundPosition: "center", backgroundSize: "cover" }}
          aria-label="Cuisine Naya Cuisine"
        >
          <div className="absolute inset-0 bg-[#09261c]/75" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071b14] via-[#0d3325]/35 to-transparent" />
          <div className="relative z-10 flex w-full flex-col justify-between gap-20 lg:py-10">
            <Link href="/" className="w-fit font-serif text-2xl tracking-tight text-white transition-opacity hover:opacity-80 sm:text-3xl">
              Naya Cuisine
            </Link>
            <div className="max-w-xl">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-white/65">Le goût, en toute simplicité</p>
              <h2 className="font-serif text-4xl leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
                La cuisine de chez nous, simplement.
              </h2>
              <p className="mt-8 max-w-md border-t border-white/25 pt-5 text-sm leading-6 text-white/75 sm:text-base">
                Recettes, favoris et besoins nutritionnels au même endroit.
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-10 lg:px-16 xl:px-24">
          <div className="w-full max-w-md animate-fade-in">
            <div className="mb-10">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-naya-terracotta">Votre espace personnel</p>
              <h1 className="font-serif text-4xl tracking-tight text-naya-text sm:text-5xl">
                {isLogin ? "Connexion" : "Créer un compte"}
              </h1>
              <p className="mt-3 text-sm leading-6 text-naya-text/60">
                {isLogin ? "Retrouvez vos recettes et vos préférences." : "Rejoignez Naya Cuisine et gardez vos recettes à portée de main."}
              </p>
            </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-naya-text">
                  Nom
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                  className="w-full rounded-naya border border-naya-text/15 bg-white/70 px-4 py-3.5 text-sm shadow-sm outline-none transition placeholder:text-naya-text/35 focus:border-naya-green focus:ring-4 focus:ring-naya-green/10"
                />
              </div>
            )}

            <div>
                <label className="mb-2 block text-sm font-semibold text-naya-text">
                  Adresse e-mail
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-naya border border-naya-text/15 bg-white/70 px-4 py-3.5 text-sm shadow-sm outline-none transition placeholder:text-naya-text/35 focus:border-naya-green focus:ring-4 focus:ring-naya-green/10"
              />
            </div>

            <div>
                <label className="mb-2 block text-sm font-semibold text-naya-text">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-naya border border-naya-text/15 bg-white/70 px-4 py-3.5 pr-12 text-sm shadow-sm outline-none transition placeholder:text-naya-text/35 focus:border-naya-green focus:ring-4 focus:ring-naya-green/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-naya-text/50 transition hover:text-naya-green focus:outline-none focus:ring-2 focus:ring-naya-green/20"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-naya border border-red-200 bg-red-50 p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {success && (
              <div className="rounded-naya border border-green-200 bg-green-50 p-3">
                <p className="text-sm text-green-600">{success}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-naya bg-naya-terracotta px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(180,71,31,0.18)] transition hover:-translate-y-0.5 hover:bg-[#9f3d1c] focus:outline-none focus:ring-4 focus:ring-naya-terracotta/20 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Chargement..." : isLogin ? "Se connecter" : "Créer mon compte"}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
                setSuccess("");
              }}
            className="text-sm font-semibold text-naya-green transition hover:text-naya-terracotta hover:underline"
            >
              {isLogin ? "Créer un compte" : "Déjà un compte? Se connecter"}
            </button>
          </div>

          {isLogin && (
            <div className="mt-4 text-center">
              <Link
                href="/auth/reset-password"
                className="text-sm text-naya-text/55 underline decoration-naya-text/25 underline-offset-4 transition hover:text-naya-green"
              >
                Mot de passe oublié ?
              </Link>
            </div>
          )}
          </div>
        </section>
      </main>
    </div>
  );
}
