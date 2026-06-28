"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  LayoutDashboard,
  BedDouble,
  CalendarDays,
  UserCheck,
  UserX,
  Sparkles,
  Users,
  MessageSquareCode,
  TrendingUp,
  Building2,
  Building,
  LogOut,
  ChevronDown
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hotels,
    activeHotel,
    setActiveHotel,
    currentUser,
    logout
  } = useApp();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const menuItems = [
    { name: "Tableau de Bord", path: "/dashboard", icon: LayoutDashboard },
   { name: "Configuration Hôtels", path: "/hotel", icon: Building2 },
    { name: "Gestion des Chambres", path: "/rooms", icon: BedDouble },
    { name: "Réservations", path: "/reservations", icon: CalendarDays },
    { name: "Check-In Express", path: "/checkin", icon: UserCheck },
    { name: "Check-Out & Facture", path: "/checkout", icon: UserX },
    { name: "Housekeeping Mobile", path: "/housekeeping", icon: Sparkles },
    { name: "Fichier Clients CRM", path: "/crm", icon: Users },
    { name: "IA Concierge & WhatsApp", path: "/concierge", icon: MessageSquareCode },
    { name: "Revenue Management IA", path: "/revenue", icon: TrendingUp },
  ];

  return (
    <aside className="w-64 glass border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-30">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-gold flex items-center justify-center shadow-lg shadow-hotelGold-500/20">
          <span className="text-slate-950 font-serif font-black text-xl">H</span>
        </div>
        <div>
          <h1 className="font-serif font-bold text-lg text-slate-100 tracking-wide">
            HOTEL<span className="text-hotelGold-500">X</span>
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
            AI Cloud PMS
          </p>
        </div>
      </div>

      {/* Multi-Hotel Selector */}
      <div className="px-4 py-4 border-b border-slate-900">
        <div className="relative group">
          <div className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-hotelGold-500/50 transition-all cursor-pointer">
            <div className="flex items-center gap-2.5">
              <Building className="w-4 h-4 text-hotelGold-500" />
              <div className="text-left">
                <p className="text-[10px] text-slate-400 font-medium leading-none">Établissement Actif</p>
                <p className="text-xs font-bold text-slate-200 mt-1 leading-none truncate max-w-[120px]">
                  {activeHotel.name}
                </p>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-hotelGold-500 transition-colors" />
          </div>

          {/* Hotel Dropdown Options */}
          <div className="absolute left-0 right-0 mt-1 bg-slate-900 border border-slate-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden">
            {hotels.map((h) => (
              <button
                key={h.id}
                onClick={() => setActiveHotel(h)}
                className={`w-full text-left px-4 py-3 text-xs hover:bg-hotelGold-500/10 transition-colors ${
                  activeHotel.id === h.id ? "text-hotelGold-500 font-bold bg-hotelGold-500/5" : "text-slate-300"
                }`}
              >
                <p className="font-semibold">{h.name}</p>
                <p className="text-[10px] text-slate-500">{h.location}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-medium transition-all group ${
                isActive
                  ? "bg-hotelGold-500/10 text-hotelGold-400 border border-hotelGold-500/20 shadow-md shadow-hotelGold-500/5"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/60 border border-transparent"
              }`}
            >
              <IconComponent
                className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                  isActive ? "text-hotelGold-500" : "text-slate-500 group-hover:text-hotelGold-400"
                }`}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-hotelGold-500">
              {currentUser?.name ? currentUser.name.charAt(0) : "K"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-200 truncate leading-none">
                {currentUser?.name || "Kemi Adebayo"}
              </p>
              <p className="text-[10px] text-hotelGold-500 font-medium mt-1 leading-none">
                {currentUser?.role || "Réception"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-all"
            title="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
