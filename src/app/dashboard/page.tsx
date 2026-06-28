"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import {
  Sparkles,
  TrendingUp,
  BedDouble,
  DollarSign,
  UserCheck,
  AlertTriangle,
  History,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const {
    activeHotel,
    rooms,
    reservations,
    iaAlerts,
    auditLogs,
    currentUser,
    triggerAIRecommendation
  } = useApp();

  // Calculations
  const totalRoomsCount = rooms.length;
  const occupiedRoomsCount = rooms.filter((r) => r.status === "Occupied").length;
  const maintenanceRoomsCount = rooms.filter((r) => r.status === "Maintenance").length;
  
  const occupancyRate = Math.round((occupiedRoomsCount / (totalRoomsCount - maintenanceRoomsCount)) * 100);

  // Average Daily Rate (ADR) = Total Room Revenue / Rooms Sold
  const roomsSold = reservations.filter((r) => r.status === "CheckedIn").length;
  const roomRevenue = reservations
    .filter((r) => r.status === "CheckedIn")
    .reduce((sum, r) => sum + r.totalAmount / 5, 0); // Simulated average daily portion of stay
  
  const adr = roomsSold > 0 ? Math.round(roomRevenue / roomsSold) : 120000;
  
  // RevPAR = Room Revenue / Total Rooms Available (or ADR * Occupancy Rate)
  const revpar = Math.round((adr * occupancyRate) / 100);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      maximumFractionDigits: 0,
    }).format(amount).replace("XOF", "FCFA");
  };

  // Occupancy trend data for custom SVG chart
  const occupancyTrend = [
    { day: "Lun", rate: 65 },
    { day: "Mar", rate: 70 },
    { day: "Mer", rate: 82 },
    { day: "Jeu", rate: 78 },
    { day: "Ven", rate: 90 },
    { day: "Sam", rate: 95 },
    { day: "Dim", rate: 88 }
  ];

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Welcome & Overview Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
            Tableau de Bord Intelligent
          </h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Bienvenue, {currentUser?.name || "Kemi"} • Établissement hôtelier :{" "}
            <span className="text-hotelGold-400 font-semibold">{activeHotel.name}</span>
          </p>
        </div>

        {/* AI Action Trigger Button */}
        <button
          onClick={triggerAIRecommendation}
          className="flex items-center gap-2 bg-gradient-gold hover:opacity-90 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider transition-opacity shadow-lg shadow-hotelGold-500/10"
        >
          <Sparkles className="w-4 h-4" /> Analyse Prévisionnelle IA
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Occupancy Rate */}
        <div className="glass-gold p-6 rounded-2xl relative overflow-hidden gold-glow">
          <div className="absolute top-0 right-0 w-24 h-24 bg-hotelGold-500/5 rounded-full blur-2xl" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              Taux d'Occupation
            </span>
            <div className="p-2 rounded-lg bg-hotelGold-500/10 border border-hotelGold-500/20 text-hotelGold-400">
              <BedDouble className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-100">{occupancyRate}%</span>
            <span className="text-xs text-emerald-400 font-semibold">+4.2% vs hier</span>
          </div>
          <div className="mt-4 w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-gold h-1.5 rounded-full transition-all duration-1000"
              style={{ width: `${occupancyRate}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            {occupiedRoomsCount} chambres louées sur {totalRoomsCount} disponibles
          </p>
        </div>

        {/* KPI 2: ADR */}
        <div className="glass p-6 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              Tarif Moyen Journalier (ADR)
            </span>
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-hotelGold-500">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">
              {formatCurrency(adr)}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            Calculé sur la base des réservations en cours
          </p>
        </div>

        {/* KPI 3: RevPAR */}
        <div className="glass p-6 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              RevPAR (Revenu Moyen/Chambre)
            </span>
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-hotelGold-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">
              {formatCurrency(revpar)}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            Mesure clé de la performance financière globale
          </p>
        </div>

        {/* KPI 4: Check-Ins Today */}
        <div className="glass p-6 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              Check-Ins du Jour
            </span>
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-100">
              {reservations.filter((r) => r.status === "Confirmed").length}
            </span>
            <span className="text-xs text-slate-500">à enregistrer</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            Utilisez le module Check-In Express pour accélérer
          </p>
        </div>
      </div>

      {/* Visual Analytics / Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Occupancy Trend SVG Chart */}
        <div className="glass lg:col-span-2 p-6 rounded-2xl">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-6">
            Tendance d'Occupation de la Semaine (%)
          </h3>

          <div className="relative h-60 w-full flex items-end justify-between pt-6 px-4">
            {/* Horizontal Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[9px] text-slate-600 border-b border-slate-800/60 pb-8">
              <div className="border-b border-slate-900 w-full text-right pr-2">100%</div>
              <div className="border-b border-slate-900 w-full text-right pr-2">75%</div>
              <div className="border-b border-slate-900 w-full text-right pr-2">50%</div>
              <div className="border-b border-slate-900 w-full text-right pr-2">25%</div>
            </div>

            {/* Bars */}
            {occupancyTrend.map((data, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 z-10 w-[12%]">
                {/* Bar */}
                <div className="w-full relative group">
                  <div
                    style={{ height: `${data.rate * 1.8}px` }}
                    className="w-full bg-slate-900 hover:bg-hotelGold-500/20 border border-slate-800 hover:border-hotelGold-500/50 rounded-t-lg transition-all duration-500 flex items-end justify-center relative overflow-hidden"
                  >
                    <div
                      style={{ height: `${data.rate * 1.8}px` }}
                      className="w-full bg-gradient-gold opacity-80 rounded-t-lg"
                    />
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 border border-slate-800 text-[10px] text-hotelGold-400 font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                      {data.rate}%
                    </div>
                  </div>
                </div>
                {/* Label */}
                <span className="text-[10px] text-slate-400 font-semibold">{data.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: AI alerts and recommendations */}
        <div className="glass p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-900">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-hotelGold-500" /> Suggestions IA Hôtelière
              </h3>
            </div>
            
            <div className="space-y-4">
              {iaAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3 hover:border-hotelGold-500/30 transition-colors"
                >
                  <div className="p-1.5 rounded-md bg-hotelGold-500/10 text-hotelGold-500 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{alert.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                      {alert.description}
                    </p>
                    <span className="text-[9px] text-slate-500 block mt-1.5">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/revenue"
            className="flex items-center justify-center gap-2 mt-6 text-xs text-hotelGold-400 hover:text-hotelGold-300 font-bold uppercase tracking-wider transition-colors pt-4 border-t border-slate-900"
          >
            Aller au Revenue Management <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Operational Logs & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Reservations Table */}
        <div className="glass lg:col-span-2 p-6 rounded-2xl">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">
            Arrivées Récentes & Activité
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-[10px] text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Chambre</th>
                  <th className="py-3 px-4">Dates</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
                </thead>
              </table>
            </div>

            <div className="space-y-1">
              {reservations.map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-slate-900/60 border border-transparent hover:border-slate-800 transition-all text-xs"
                >
                  <div className="font-semibold text-slate-200">{res.guestName}</div>
                  <div className="text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[10px]">
                    Ch. {res.roomNumber}
                  </div>
                  <div className="text-slate-400 font-medium">
                    {res.checkInDate} au {res.checkOutDate}
                  </div>
                  <div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                      res.status === "CheckedIn"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : res.status === "Confirmed"
                        ? "bg-hotelGold-500/10 text-hotelGold-400 border border-hotelGold-500/20"
                        : "bg-slate-900 text-slate-500 border border-slate-800"
                    }`}>
                      {res.status === "CheckedIn" ? "Sur Place" : "Confirmé"}
                    </span>
                  </div>
                  <div className="text-right">
                    {res.status === "Confirmed" ? (
                      <Link
                        href="/checkin"
                        className="text-[10px] bg-hotelGold-500 hover:opacity-90 text-slate-950 font-bold px-2.5 py-1 rounded transition-opacity"
                      >
                        Enregistrer Check-In
                      </Link>
                    ) : res.status === "CheckedIn" ? (
                      <Link
                        href="/checkout"
                        className="text-[10px] bg-slate-900 border border-slate-800 hover:border-red-500/30 text-slate-300 hover:text-red-400 font-semibold px-2.5 py-1 rounded transition-all"
                      >
                        Enregistrer Départ
                      </Link>
                    ) : (
                      <span className="text-[10px] text-slate-500">Séjour Clos</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
        </div>

        {/* Audit / Operations Log */}
        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-900">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" /> Journal d'Activité
            </h3>
          </div>
          
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div key={log.id} className="text-xs relative pl-4 border-l border-slate-800 pb-4 last:pb-0">
                <div className="absolute -left-[4.5px] top-1.5 w-2.5 h-2.5 rounded-full bg-hotelGold-500/40 border border-hotelGold-500" />
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold mb-1">
                  <span>{log.user}</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="font-bold text-slate-300">{log.action}</div>
                <div className="text-slate-400 mt-0.5 text-[11px] leading-relaxed">{log.details}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
