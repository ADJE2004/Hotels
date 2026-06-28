"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { TrendingUp, Sparkles, CheckCircle, RefreshCcw, Landmark, HelpCircle } from "lucide-react";

export default function RevenuePage() {
  const { rooms, applyDynamicPricing, activeHotel } = useApp();
  const [multiplier, setMultiplier] = useState(1.15); // Default +15%
  const [isApplied, setIsApplied] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      maximumFractionDigits: 0,
    }).format(amount).replace("XOF", "FCFA");
  };

  const handleApplyAIPricing = () => {
    rooms.forEach((room) => {
      // Calculate dynamic price
      const optimizedPrice = Math.round(room.basePrice * multiplier);
      applyDynamicPricing(room.number, optimizedPrice);
    });
    setIsApplied(true);
    setTimeout(() => setIsApplied(false), 3000);
  };

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
            Revenue Management IA
          </h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Optimisation dynamique des tarifs en fonction du taux d'occupation, de l'affluence aérienne et de la saisonnalité.
          </p>
        </div>

        <button
          onClick={handleApplyAIPricing}
          className="flex items-center gap-2 bg-gradient-gold hover:opacity-90 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider transition-opacity shadow-lg shadow-hotelGold-500/10"
        >
          <Sparkles className="w-4 h-4" /> Appliquer Tarification IA
        </button>
      </div>

      {/* Grid splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Interactive Room prices table (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass rounded-2xl overflow-hidden shadow-xl">
            <div className="p-5 border-b border-slate-900 bg-slate-900/20 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Ajustements Tarifaires Dynamiques</span>
              {isApplied && (
                <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Appliqués !
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-400 font-bold uppercase tracking-wider bg-slate-950/20">
                    <th className="py-4 px-6">Chambre</th>
                    <th className="py-4 px-6">Type</th>
                    <th className="py-4 px-6">Tarif Base</th>
                    <th className="py-4 px-6">Tarif Actuel</th>
                    <th className="py-4 px-6 text-hotelGold-400">Tarif Suggéré IA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {rooms.map((room) => {
                    const suggestedPrice = Math.round(room.basePrice * multiplier);
                    return (
                      <tr key={room.number} className="hover:bg-slate-900/30 transition-colors">
                        <td className="py-4 px-6 font-mono font-bold text-slate-200">Ch. {room.number}</td>
                        <td className="py-4 px-6 font-medium text-slate-400">{room.type}</td>
                        <td className="py-4 px-6 text-slate-500 font-medium">
                          {formatCurrency(room.basePrice)}
                        </td>
                        <td className="py-4 px-6 font-semibold text-slate-200">
                          {formatCurrency(room.currentPrice)}
                        </td>
                        <td className="py-4 px-6 font-black text-hotelGold-400">
                          {formatCurrency(suggestedPrice)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Revenue Settings Card (1 Col) */}
        <div className="glass p-6 rounded-2xl flex flex-col justify-between h-[450px]">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-hotelGold-500" /> Facteurs d'Optimisation IA
            </h3>

            <div className="space-y-3.5">
              {/* Factor 1: Local Occupancy */}
              <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-850 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-200">Taux d'occupation ce weekend</span>
                  <p className="text-[10px] text-slate-500 font-semibold">Tendance forte (85%)</p>
                </div>
                <span className="text-hotelGold-500 font-bold">+15%</span>
              </div>

              {/* Factor 2: Seasonality */}
              <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-850 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-200">Saison Touristique locale</span>
                  <p className="text-[10px] text-slate-500 font-semibold">Saison haute (Hivernage/Fêtes)</p>
                </div>
                <span className="text-hotelGold-500 font-bold">+10%</span>
              </div>

              {/* Multiplier Slider adjustment */}
              <div className="pt-4 border-t border-slate-900/60 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-300">
                  <span>Ajustement Multiplicateur</span>
                  <span className="text-hotelGold-400">+{Math.round((multiplier - 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="1.00"
                  max="1.50"
                  step="0.05"
                  value={multiplier}
                  onChange={(e) => setMultiplier(parseFloat(e.target.value))}
                  className="w-full accent-hotelGold-500 bg-slate-900 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-semibold">
                  <span>Base (+0%)</span>
                  <span>Max (+50%)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-slate-900/30 border border-slate-900 text-[10px] text-slate-500 leading-normal flex items-start gap-1.5">
              <Landmark className="w-4 h-4 text-hotelGold-500 flex-shrink-0 mt-0.5" />
              <span>
                La tarification dynamique applique automatiquement les augmentations recommandées à l'ensemble du planning pour maximiser le RevPAR journalier.
              </span>
            </div>

            <button
              onClick={handleApplyAIPricing}
              className="w-full bg-gradient-gold hover:opacity-90 text-slate-950 font-bold py-3 px-4 rounded-lg text-xs uppercase tracking-wider transition-opacity shadow-lg shadow-hotelGold-500/10"
            >
              Appliquer Tarif suggéré IA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
