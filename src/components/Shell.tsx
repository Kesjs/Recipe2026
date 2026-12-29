"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PlusCircle, User, BookOpen, ShieldCheck, LogOut, PanelLeftClose, PanelLeftOpen, Menu, X } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Vue d’ensemble", Icon: LayoutDashboard },
  { href: "/recettes/creer", label: "Créer une recette", Icon: PlusCircle },
  { href: "/profil", label: "Profil nutritionnel", Icon: User },
  { href: "/recettes", label: "Catalogue", Icon: BookOpen },
];
const ADMIN_NAV = [
  { href: "/admin", label: "Vue d’ensemble", Icon: LayoutDashboard },
  { href: "/admin#recettes", label: "Recettes", Icon: BookOpen },
  { href: "/admin#aliments", label: "Aliments", Icon: PlusCircle },
  { href: "/admin#categories", label: "Catégories", Icon: ShieldCheck },
];

export default function Shell({ title, admin = false, actions, children }: { title: string; admin?: boolean; actions?: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    try { setCollapsed(localStorage.getItem("naya-sidebar") === "1"); } catch {}
    import("@/lib/supabase").then(async ({ supabase }) => {
      if (!supabase) return;
      const { data } = await supabase.auth.getUser();
      setEmail(data.user?.email ?? "");
    });
  }, []);

  function toggle() {
    setCollapsed(!collapsed);
    try { localStorage.setItem("naya-sidebar", collapsed ? "0" : "1"); } catch {}
  }
  async function signOut() {
    const { supabase } = await import("@/lib/supabase");
    await supabase?.auth.signOut();
    window.location.href = "/";
  }

  const items = admin ? ADMIN_NAV : NAV;
  const item = "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors hover:bg-white/10 aria-[current=page]:bg-[#f6f1e7] aria-[current=page]:font-semibold aria-[current=page]:text-[#173a2a]";
  const hide = collapsed ? "md:sr-only" : "";

  return (
    <div className="flex min-h-screen bg-[#f6f1e7] text-[#1f2a1f]">
      {open && <button aria-label="Fermer le menu" className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-[#173a2a] p-3 text-[#f6f1e7] transition-all md:sticky md:top-0 md:h-screen md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "md:w-[4.5rem]" : ""}`}>
        <div className="mb-6 flex h-11 items-center justify-between px-2">
          <Link href="/" className={`font-serif text-2xl ${hide}`}>Naya</Link>
          <button onClick={toggle} className="hidden p-1 md:block" aria-label={collapsed ? "Agrandir le menu" : "Réduire le menu"}>{collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}</button>
          <button onClick={() => setOpen(false)} className="p-1 md:hidden" aria-label="Fermer le menu"><X size={20} /></button>
        </div>
        <nav className="space-y-1">
          {items.map(({ href, label, Icon }) => (
            <Link key={href} href={href} title={label} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined} className={item}><Icon size={19} className="shrink-0" /><span className={hide}>{label}</span></Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/20 pt-3">
          <p className={`truncate px-3 pb-2 text-xs text-white/70 ${hide}`}>{email}{admin && " · administrateur"}</p>
          <button onClick={signOut} title="Déconnexion" className={`${item} w-full`}><LogOut size={19} className="shrink-0" /><span className={hide}>Déconnexion</span></button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-[#1f2a1f]/15 bg-[#f6f1e7] px-5 py-3 md:px-8">
          <button onClick={() => setOpen(true)} className="p-1 md:hidden" aria-label="Ouvrir le menu"><Menu /></button>
          <h1 className="mr-auto font-serif text-2xl md:text-3xl">{title}</h1>
          {actions}
        </header>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
