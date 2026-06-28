"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Sparkles, Building, KeyRound, ShieldAlert, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, authError } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const success = await login(email, password);
    setIsSubmitting(false);
    if (success) {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-slate-950 overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-hotelGold-500/5 blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-navy-500/10 blur-[120px]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="w-full max-w-md glass-gold rounded-2xl shadow-premium p-8 relative z-10 animate-slide-in">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-gold flex items-center justify-center mx-auto mb-4 gold-glow">
            <span className="text-slate-950 font-serif font-black text-3xl">H</span>
          </div>
          <h1 className="font-serif font-bold text-2xl text-slate-100 tracking-wide">
            HOTEL<span className="text-hotelGold-500">X</span>
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-1">
            AI Cloud PMS Premium
          </p>
          <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-hotelGold-500/10 border border-hotelGold-500/20 text-[10px] text-hotelGold-400 font-semibold">
            <Sparkles className="w-3 h-3" /> Marché Africain & International
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {authError && (
            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-lg p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Adresse Email Professionnelle
            </label>
            <div className="relative">
              <Building className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@hotelx.ai"
                className="w-full bg-slate-900/80 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-hotelGold-500/70 transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Mot de Passe
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900/80 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-hotelGold-500/70 transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-gold hover:opacity-90 text-slate-950 font-bold py-3 px-4 rounded-lg text-xs uppercase tracking-wider transition-opacity mt-2 shadow-lg shadow-hotelGold-500/15 disabled:opacity-50"
          >
            {isSubmitting ? "Connexion..." : "Se Connecter à la Session"}
          </button>

          <p className="text-center text-xs text-slate-500 mt-2">
            Pas encore de compte ?{" "}
            <a href="/register" className="text-hotelGold-400 font-semibold hover:underline">
              Créer un compte
            </a>
          </p>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-900 flex items-center gap-2.5 justify-center">
          <ShieldAlert className="w-4 h-4 text-slate-500" />
          <span className="text-[10px] text-slate-500 font-medium">
            Accès sécurisé SSL • Mots de passe hashés (bcrypt) • Isolation Hôtel active
          </span>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 text-xs text-slate-600 font-semibold space-y-1 hidden md:block">
        <p>Starter: 29€/mois</p>
        <p>Business: 79€/mois</p>
        <p>Enterprise: Sur devis</p>
      </div>
    </div>
  );
}
