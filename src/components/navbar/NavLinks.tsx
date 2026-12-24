"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavLinksProps {
  isScrolled: boolean;
  isSearchExpanded: boolean;
}

export default function NavLinks({ isScrolled, isSearchExpanded }: NavLinksProps) {
  const pathname = usePathname();

  const links = [
    { name: "Mon assiette", href: "/assiette" },
    { name: "Recettes", href: "/recettes" },
    { name: "Nutrition", href: "/nutrition" },
    { name: "Actualités", href: "/actualites" },
  ];

  return (
    <div className="hidden md:flex items-center space-x-10 relative z-10">
      {links.map((link) => (
        <Link 
          key={link.href}
          href={link.href} 
          className={`text-sm font-semibold transition-colors pb-0.5 relative z-10 ${
            pathname === link.href 
              ? "text-emerald-900 border-b-2 border-emerald-600" 
              : "text-zinc-500 hover:text-emerald-900"
          }`}
        >
          {link.name}
        </Link>
      ))}
    </div>
  );
}
