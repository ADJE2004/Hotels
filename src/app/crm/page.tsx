"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Users, Search, Star, MessageSquare, MapPin, Globe, CreditCard } from "lucide-react";

export default function CRMPage() {
  const { customers, activeHotel } = useApp();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCustomers = customers.filter((c) => {
    return (
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.country.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      maximumFractionDigits: 0,
    }).format(amount).replace("XOF", "FCFA");
  };

  // Metrics
  const totalSpentAll = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const averageSpent = customers.length > 0 ? Math.round(totalSpentAll / customers.length) : 0;

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
            Fichier Clients & CRM
          </h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Préférences clients, historique des dépenses, fidélisation et fiches d'accueil personnalisées.
          </p>
        </div>
      </div>

      {/* CRM Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-5 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-hotelGold-500/10 text-hotelGold-500 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold">Total Clients Fichier</span>
            <h4 className="text-xl font-bold text-slate-200 mt-0.5">{customers.length} Fiches</h4>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold">Volume d'Affaires CRM</span>
            <h4 className="text-xl font-bold text-slate-200 mt-0.5">{formatCurrency(totalSpentAll)}</h4>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold">Panier Moyen Client</span>
            <h4 className="text-xl font-bold text-slate-200 mt-0.5">{formatCurrency(averageSpent)}</h4>
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="glass p-5 rounded-2xl flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, pays..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
          />
        </div>
      </div>

      {/* Client List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCustomers.map((customer) => (
          <div
            key={customer.id}
            className="glass p-6 rounded-2xl border border-slate-850 hover:border-hotelGold-500/20 transition-all flex flex-col justify-between space-y-4"
          >
            {/* Header: Name, Country, and Visits */}
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-100">{customer.name}</h3>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-hotelGold-500" /> {customer.country}
                  {customer.idNumber && (
                    <span className="bg-slate-900 px-1.5 py-0.5 rounded text-[9px] font-bold font-mono">
                      {customer.idType}: {customer.idNumber}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 bg-hotelGold-500/10 border border-hotelGold-500/20 text-hotelGold-400 px-2 py-0.5 rounded text-[10px] font-bold">
                <Star className="w-3 h-3 fill-hotelGold-500" /> {customer.visitsCount} Séjours
              </div>
            </div>

            {/* Notes/Preferences Section */}
            <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-900 text-[11px] text-slate-400">
              <div className="font-semibold text-slate-300 flex items-center gap-1 mb-1">
                <MessageSquare className="w-3.5 h-3.5 text-hotelGold-500" /> Préférences & Notes IA
              </div>
              <p className="leading-relaxed italic">
                {customer.notes || "Aucune préférence particulière renseignée dans le dossier."}
              </p>
            </div>

            {/* Spend Footer */}
            <div className="border-t border-slate-900 pt-3 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold">Contact</span>
                <p className="text-slate-300 font-medium mt-0.5">{customer.phone}</p>
                <p className="text-slate-400 text-[10px]">{customer.email}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Total Dépensé</span>
                <p className="text-slate-200 font-black mt-0.5">{formatCurrency(customer.totalSpent)}</p>
              </div>
            </div>
          </div>
        ))}
        {filteredCustomers.length === 0 && (
          <div className="col-span-full p-12 text-center text-slate-500 text-xs">
            Aucun client ne correspond à votre recherche.
          </div>
        )}
      </div>
    </div>
  );
}
