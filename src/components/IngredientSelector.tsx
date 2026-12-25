"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Ingredient } from "@/lib/types";

interface IngredientSelectorProps {
  value: string;
  onChange: (value: string) => void;
  options: Ingredient[];
  placeholder?: string;
}

// "Attiéké" et "attieke" doivent donner le même résultat
const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export default function IngredientSelector({
  value,
  onChange,
  options,
  placeholder = "Tapez un aliment : manioc, poisson…",
}: IngredientSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(0);

  const normalizedSearch = normalize(search);
  const results = normalizedSearch
    ? options.filter((o) => normalize(o.name).includes(normalizedSearch)).slice(0, 8)
    : [];
  const selected = options.find((o) => o.name === value);

  const select = (name: string) => {
    onChange(name);
    setSearch("");
    setIsOpen(false);
    setActive(0);
  };

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setActive((i) => Math.max(0, Math.min(i + 1, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault(); // ne pas envoyer le formulaire
      if (isOpen && results[active]) select(results[active].name);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  }

  if (selected) {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-slate-300 rounded-sm">
        <div>
          <div className="text-sm font-semibold text-slate-900">{selected.name}</div>
          <div className="text-xs text-slate-500">{selected.calories_per_100g} kcal pour 100 g</div>
        </div>
        <button type="button" onClick={() => onChange("")} className="text-sm font-semibold text-[#b4471f] hover:text-[#b4471f]">
          Changer
        </button>
      </div>
    );
  }

  return (
    <div
      className="relative w-full"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsOpen(false);
      }}
    >
      <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
      <input
        type="text"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setActive(0);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onClick={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label="Chercher un aliment"
        className="w-full pl-9 pr-3 py-3 bg-white border border-slate-300 rounded-sm text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#b4471f] focus:border-transparent"
      />
      {isOpen && normalizedSearch && (
        <div className="absolute top-full left-0 right-0 mt-2 max-h-64 overflow-y-auto bg-white border border-slate-300 rounded-sm z-50">
          {results.map((o, i) => (
            <button
              key={o.name}
              type="button"
              ref={(el) => { if (i === active) el?.scrollIntoView({ block: "nearest" }); }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(o.name)}
              className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-sm ${i === active ? "bg-[#efe6d4] text-emerald-900" : "text-slate-700 hover:bg-[#fffaf0]"}`}
            >
              <span className="font-medium">{o.name}</span>
              <span className="text-xs text-slate-500">{o.calories_per_100g} kcal / 100 g</span>
            </button>
          ))}
          {results.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-slate-500">Cet aliment n&apos;est pas encore dans la liste.</p>
          )}
        </div>
      )}
    </div>
  );
}
