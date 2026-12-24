"use client";

import { Leaf, MailCheck } from "lucide-react";
import { Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({ subsets: ["latin"] });

interface WelcomeScreenProps {
  name: string;
  email: string;
  needsConfirmation: boolean;
  onBackToLogin: () => void;
}

export default function WelcomeScreen({
  name,
  email,
  needsConfirmation,
  onBackToLogin,
}: WelcomeScreenProps) {
  const firstName = name.trim().split(/\s+/)[0];
  const Icon = needsConfirmation ? MailCheck : Leaf;

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-gradient-to-br from-emerald-50 via-white to-zinc-50 text-center">
      <style>{`
        @keyframes welcome-pop {
          0% { opacity: 0; transform: scale(0.4) rotate(-25deg); }
          70% { opacity: 1; transform: scale(1.08) rotate(4deg); }
          100% { opacity: 1; transform: scale(1) rotate(0); }
        }
        @keyframes welcome-rise {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes welcome-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .welcome-pop { animation: welcome-pop 0.6s ease-out both; }
        .welcome-rise { animation: welcome-rise 0.5s ease-out 0.25s both; }
        .welcome-fill { transform-origin: left; animation: welcome-fill 2s ease-in-out both; }
        @media (prefers-reduced-motion: reduce) {
          .welcome-pop, .welcome-rise { animation: none; }
        }
      `}</style>

      <div role="status" className="w-full max-w-md flex flex-col items-center">
        <div className="welcome-pop w-24 h-24 rounded-full bg-emerald-600 flex items-center justify-center shadow-xl shadow-emerald-600/30 mb-8">
          <Icon className="w-11 h-11 text-white" />
        </div>

        <div className="welcome-rise w-full">
          <h1 className={`${playfair.className} text-4xl md:text-5xl text-zinc-900 leading-tight mb-4 break-words`}>
            {needsConfirmation
              ? "Vérifiez votre boîte mail"
              : firstName
                ? `Bienvenue, ${firstName}`
                : "Bienvenue"}
          </h1>

          {needsConfirmation ? (
            <>
              <p className="text-zinc-600 text-lg leading-relaxed">
                Un lien d&apos;activation a été envoyé à{" "}
                <span className="font-semibold text-zinc-900 break-all">{email}</span>
              </p>
              <button
                type="button"
                onClick={onBackToLogin}
                className="mt-8 text-emerald-600 hover:text-emerald-700 font-semibold transition-colors"
              >
                Retour à la connexion
              </button>
            </>
          ) : (
            <>
              <p className="text-zinc-600 text-lg">Votre cuisine est prête.</p>
              <div className="mt-8 mx-auto w-48 h-1 rounded-full bg-emerald-100 overflow-hidden">
                <div className="welcome-fill h-full bg-emerald-600" />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
