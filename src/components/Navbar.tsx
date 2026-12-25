"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X, User } from "lucide-react";
import { useState, useEffect } from "react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { supabase } = await import("@/lib/supabase");
        if (!supabase) return;
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
      } catch (error) {
        console.error("Error checking auth:", error);
      }
    };
    checkUser();
  }, []);

  const handleLogout = async () => {
    try {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) return;
      await supabase.auth.signOut();
      setUser(null);
      router.push("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const navLinks = [
    { name: "Accueil", href: "/" },
    { name: "Recettes", href: "/recettes" },
    { name: "Mon assiette", href: "/assiette" },
    { name: "Nutrition", href: "/nutrition" },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="Naya Cuisine" width={40} height={40} className="w-10 h-10" />
            <span className="font-serif text-xl font-bold text-naya-green">Naya</span>
          </Link>

          {/* Nav links desktop */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "text-naya-green"
                    : "text-naya-text/70 hover:text-naya-green"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* User actions desktop */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-sm text-naya-text/70 hover:text-naya-green flex items-center gap-1"
                >
                  <User className="w-4 h-4" />
                  Tableau de bord
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm text-naya-text/70 hover:text-red-600"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                className="px-4 py-2 bg-naya-green text-white text-sm font-medium rounded-naya hover:opacity-90"
              >
                Se connecter
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-naya-text"
            aria-label="Menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-naya text-sm font-medium ${
                  isActive(link.href)
                    ? "bg-naya-cream text-naya-green"
                    : "text-naya-text/70 hover:bg-naya-cream"
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="border-t border-gray-200 pt-3 mt-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-naya text-sm font-medium text-naya-text/70 hover:bg-naya-cream"
                  >
                    Tableau de bord
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 rounded-naya text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Déconnexion
                  </button>
                </>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 bg-naya-green text-white text-sm font-medium rounded-naya text-center"
                >
                  Se connecter
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
