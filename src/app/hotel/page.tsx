"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Building2, MapPin, Coins, Star } from "lucide-react";

export default function HotelPage() {
  const { addHotel, isLoading } = useApp();

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [currency, setCurrency] = useState("FCFA");
  const [stars, setStars] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!name.trim()) {
      setError("Le nom est requis");
      return;
    }

    try {
      await addHotel({ name, location, currency, stars });

      setSuccess(true);
      // Réinitialiser le formulaire après succès
      setName("");
      setLocation("");
      setCurrency("FCFA");
      setStars(3);
    } catch (err: any) {
      setError(err?.message || "Erreur lors de la création de l'hôtel.");
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-8 animate-slide-in">
      <div>
        <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
          Ajouter un Établissement
        </h2>
        <p className="text-xs text-slate-400 mt-1.5">
          Enregistre un nouvel hôtel dans le système HOTELX.
        </p>
      </div>

      <div className="glass-gold p-6 rounded-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-lg p-3">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-lg p-3">
              Hôtel créé avec succès !
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Nom de l'hôtel
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Savana Palace & Spa"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Localisation
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex: Dakar, Sénégal"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Devise
              </label>
              <div className="relative">
                <Coins className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500 appearance-none cursor-pointer"
                >
                  <option value="FCFA" className="bg-slate-950">FCFA</option>
                  <option value="EUR" className="bg-slate-950">EUR</option>
                  <option value="USD" className="bg-slate-950">USD</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Étoiles
              </label>
              <div className="relative">
                <Star className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <select
                  value={stars}
                  onChange={(e) => setStars(parseInt(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500 appearance-none cursor-pointer"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n} className="bg-slate-950">
                      {n} étoile{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-gold hover:opacity-90 text-slate-950 font-bold py-3 px-4 rounded-lg text-xs uppercase tracking-wider transition-opacity mt-2 shadow-lg shadow-hotelGold-500/15 disabled:opacity-50"
          >
            {isLoading ? "Création..." : "Créer l'établissement"}
          </button>
        </form>
      </div>
    </div>
  );
}
