import { Search } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
          <Search className="w-8 h-8 text-emerald-600" />
        </div>
        
        <h1 className="text-6xl font-bold text-emerald-600 mb-2">404</h1>
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Page introuvable
        </h2>
        
        <p className="text-slate-600 mb-6">
          Désolé, la page que vous recherchez n&apos;existe pas ou a été déplacée.
        </p>
        
        <Link
          href="/"
          className="inline-block py-3 px-6 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 transition-colors"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}
