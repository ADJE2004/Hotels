"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Sparkles, User as UserIcon, Building, KeyRound, AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { register, authError } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleName, setRoleName] = useState<"Admin" | "Réceptionniste" | "Gouvernante">("Réceptionniste");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roles: Array<"Admin" | "Réceptionniste" | "Gouvernante"> = ["Admin", "Réceptionniste", "Gouvernante"];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const success = await register({ name, email, password, roleName });
    setIsSubmitting(false);
    if (success) {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-slate-950 overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-hotelGold-500/5 blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-navy-500/10 blur-[120px]" />

      <div className="w-full max-w-md glass-gold rounded-2xl shadow-premium p-8 relative z-10 animate-slide-in">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-gold flex items-center justify-center mx-auto mb-4 gold-glow">
            <span className="text-slate-950 font-serif font-black text-3xl">H</span>
          </div>
          <h1 className="font-serif font-bold text-2xl text-slate-100 tracking-wide">
            HOTEL<span className="text-hotelGold-500">X</span>
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-1">
            Créer votre compte collaborateur
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          {authError && (
            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-lg p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Rôle
            </label>
            <div className="grid grid-cols-3 gap-2">
              {roles.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleName(r)}
                  className={`py-2 px-1 text-center rounded-lg text-xs font-bold border transition-all ${
                    roleName === r
                      ? "border-hotelGold-500 bg-hotelGold-500/10 text-hotelGold-400"
                      : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Nom complet
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Kemi Adebayo"
                className="w-full bg-slate-900/80 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-hotelGold-500/70 transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Email professionnel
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
              Mot de passe
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 caractères"
                minLength={8}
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
            {isSubmitting ? "Création..." : "Créer mon compte"}
          </button>

          <p className="text-center text-xs text-slate-500 mt-2">
            Déjà un compte ?{" "}
            <a href="/login" className="text-hotelGold-400 font-semibold hover:underline">
              Se connecter
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
