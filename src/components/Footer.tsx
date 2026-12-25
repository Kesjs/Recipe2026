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
    <footer className="bg-naya-green text-white/70 py-16 px-6 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Image src="/logo.png" alt="Naya" width={40} height={40} className="w-10 h-10" />
              <span className="font-serif text-2xl font-bold text-white">Naya</span>
            </div>
            <p className="text-sm leading-relaxed">
              Découvrez les recettes béninoises et leur valeur nutritionnelle.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/recettes" className="hover:text-white transition-colors">Recettes</Link></li>
              <li><Link href="/assiette" className="hover:text-white transition-colors">Mon assiette</Link></li>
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
            <h4 className="text-white font-bold mb-4 text-sm">Contact</h4>
            <p className="text-sm">
              Une question? Contactez-nous via le formulaire de la page Aide.
            </p>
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
