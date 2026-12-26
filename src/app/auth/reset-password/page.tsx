"use client";

import { useState } from "react";
import { Mail, ArrowLeft, AlertCircle, KeyRound, ShieldCheck, Zap, Clock } from "lucide-react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) {
        throw new Error("Service indisponible. Réessayez plus tard.");
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });

      if (error) throw error;
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-naya-cream text-naya-text">
      <main className="grid min-h-[100dvh] lg:grid-cols-[minmax(0,1.05fr)_minmax(460px,0.95fr)]">

          {/* Left column */}
          <div className="hidden lg:flex flex-col justify-center space-y-8 pr-8">
            <div>
              <span className="text-naya-terracotta font-semibold tracking-[0.22em] text-xs uppercase">Votre espace personnel</span>
              <h1 className="font-serif text-5xl xl:text-6xl text-naya-text leading-tight mt-5 mb-6">
                Mot de passe<br /><span className="text-naya-terracotta">oublié ?</span>
              </h1>
              <p className="text-naya-text/65 text-lg leading-relaxed">
                Entrez votre adresse e-mail et recevez un lien sécurisé pour choisir un nouveau mot de passe.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { icon: <ShieldCheck className="w-5 h-5 text-[#b4471f]" />, text: "Lien sécurisé et unique" },
                { icon: <Zap className="w-5 h-5 text-[#b4471f]" />, text: "Reçu en quelques secondes" },
                { icon: <Clock className="w-5 h-5 text-[#b4471f]" />, text: "Valable pendant 24 heures" },
              ].map((item) => (
                <div key={item.text} className="flex items-center space-x-3">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="text-naya-text/65 text-sm">{item.text}</span>
                </div>
              ))}
            </div>

            {/* Decorative divider */}
            <div className="w-16 h-1 bg-naya-green rounded-full" />
          </div>

          {/* Right column — formulaire */}
          <div className="w-full">
            {/* Glassmorphism Card */}
            <div className="rounded-naya border border-naya-text/10 bg-white/75 p-8 shadow-[0_20px_60px_rgba(23,58,42,0.08)] backdrop-blur-xl sm:p-10">

              {/* Retour */}
              <Link
                href="/auth"
                className="inline-flex items-center space-x-2 text-naya-text/60 hover:text-naya-green transition-colors text-sm mb-8"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Retour à la connexion</span>
              </Link>

                <header className="mb-8 text-center lg:text-left">
                {/* Titre visible uniquement sur mobile */}
                <h1 className="font-serif text-3xl md:text-4xl text-naya-text mb-3 leading-tight lg:hidden">
                  Mot de passe oublié ?
                </h1>
                <p className="text-naya-text/65 text-base">
                  Entrez votre email pour recevoir un lien de réinitialisation.
                </p>
              </header>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-sm text-red-700 text-sm font-medium animate-in fade-in flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success ? (
                <div className="flex flex-col items-center text-center space-y-5 py-6">
                  <div className="w-16 h-16 rounded-full bg-[#efe6d4] border border-emerald-200 flex items-center justify-center">
                    <Mail className="w-8 h-8 text-[#b4471f]" />
                  </div>
                  <div>
                    <p className="text-zinc-900 font-semibold text-lg mb-2">Email envoyé !</p>
                    <p className="text-zinc-600 text-sm leading-relaxed">
                      Vérifiez votre boîte mail. Le lien est valable 24 heures.
                    </p>
                  </div>
                  <Link
                    href="/auth"
                    className="mt-2 text-[#b4471f] hover:text-[#b4471f] font-semibold transition-colors text-sm"
                  >
                    Retour à la connexion
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-naya-text">Adresse e-mail</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="votre@email.com"
                        required
                        className="w-full rounded-naya border border-naya-text/15 bg-white/70 py-3.5 pl-12 pr-4 text-sm text-naya-text shadow-sm outline-none transition focus:border-naya-terracotta focus:ring-4 focus:ring-naya-terracotta/10"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-naya bg-naya-terracotta py-3.5 font-semibold text-white shadow-[0_10px_24px_rgba(180,71,31,0.18)] transition hover:-translate-y-0.5 hover:bg-[#9f3d1c] flex items-center justify-center space-x-2 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <KeyRound className="w-5 h-5" />
                    <span>{loading ? "Envoi en cours..." : "Envoyer le lien"}</span>
                  </button>
                </form>
              )}

              {!success && (
                <div className="mt-8 pt-6 border-t border-naya-text/10 text-center">
                  <p className="text-naya-text/60 text-sm mb-2">Vous vous souvenez de votre mot de passe ?</p>
                  <Link
                    href="/auth"
                    className="text-[#b4471f] hover:text-[#b4471f] font-semibold transition-colors"
                  >
                    Se connecter
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
