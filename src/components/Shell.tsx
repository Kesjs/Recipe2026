"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Shell({ title, admin, children }: { title: string; admin?: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const links = [["/dashboard", "Mon espace"], ["/assiette", "Mon assiette"], ["/recettes/creer", "Créer une recette"], ["/profil", "Profil nutritionnel"], ["/recettes", "Catalogue"], ...(admin ? [["/admin", "Administration"]] : [])];
  async function signOut() {
    const { supabase } = await import("@/lib/supabase");
    await supabase?.auth.signOut();
    window.location.href = "/";
  }
  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#1f2a1f] md:grid md:grid-cols-[15rem_1fr]">
      <nav className="flex gap-5 overflow-x-auto bg-[#173a2a] px-5 py-4 text-[#f6f1e7] md:sticky md:top-0 md:h-screen md:flex-col md:py-8">
        <Link href="/" className="whitespace-nowrap font-serif text-2xl">Naya</Link>
        {links.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="whitespace-nowrap border-b-2 border-transparent py-1 aria-[current=page]:border-[#e8a35b] md:border-b-0 md:border-l-2 md:pl-3">{label}</Link>
        ))}
        <button onClick={signOut} className="whitespace-nowrap text-left md:mt-auto">Déconnexion</button>
      </nav>
      <main className="min-w-0 px-5 py-8 md:px-10">
        <h1 className="mb-8 font-serif text-4xl">{title}</h1>
        {children}
      </main>
    </div>
  );
}
