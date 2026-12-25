"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Instagram, Twitter, Sparkles, ArrowRight } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setEmail("");
    setMessage("");
  };

  return (
    <footer className="bg-black text-white/70 py-16 px-6 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Image src="/Naya_cuisine.png" alt="Naya Cuisine" width={40} height={40} className="w-10 h-10 object-contain" />
              <span className="font-serif text-2xl font-bold text-white">Naya Cuisine</span>
            </div>
            <p className="text-sm leading-relaxed">
              Découvrez les recettes béninoises et leur valeur nutritionnelle.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/recettes" className="hover:text-white transition-colors">Recettes</Link></li>
              <li><Link href="/nutrition" className="hover:text-white transition-colors">Nutrition</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm">Informations</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/aide" className="hover:text-white transition-colors">Aide</Link></li>
              <li><Link href="/legal" className="hover:text-white transition-colors">Mentions légales</Link></li>
              <li><Link href="/actualites" className="hover:text-white transition-colors">Actualités</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm">Recevoir les nouveautés</h4>
            <p className="text-sm mb-4">Nouvelles recettes et histoires culinaires africaines.</p>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <label htmlFor="footer-email" className="sr-only">Adresse e-mail</label>
              <input id="footer-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Votre e-mail" className="min-w-0 flex-1 rounded-naya border border-white/30 bg-white px-3 py-2 text-sm text-black placeholder:text-black/50" />
              <button type="submit" className="rounded-naya bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-naya-ochre hover:text-white">S&apos;inscrire</button>
            </form>
            {submitted && <p role="status" className="mt-2 text-xs text-white">Merci, votre inscription est enregistrée.</p>}
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 text-center">
          <p className="text-xs text-white/60">
            © 2026 Naya Cuisine. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
