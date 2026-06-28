"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import { useApp } from "@/context/AppContext";
import { Sparkles, Bell, Calendar, ShieldAlert } from "lucide-react";

export default function PMSLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { iaAlerts } = useApp();
  const [showNotificationModal, setShowNotificationModal] = useState(false);

  // If we are on the login page, render without sidebar/layout
  if (pathname === "/") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-900 glass px-8 flex items-center justify-between sticky top-0 z-20">
          {/* Left: Quick Date & Context */}
          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-hotelGold-500" />
            <span className="text-xs font-semibold text-slate-300">
              {new Date().toLocaleDateString("fr-FR", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          {/* Right: AI Quick Indicator, Notifications, and System Mode */}
          <div className="flex items-center gap-4">
            {/* AI Optimization Mode Indicator */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-hotelGold-500/10 border border-hotelGold-500/20 text-[10px] text-hotelGold-400 font-bold animate-pulse-glow">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Optimisation IA Active</span>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationModal(!showNotificationModal)}
                className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-hotelGold-500 hover:border-hotelGold-500/30 transition-all relative"
              >
                <Bell className="w-4 h-4" />
                {iaAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-hotelGold-500 rounded-full border-2 border-slate-900" />
                )}
              </button>

              {/* Quick Alerts Dropdown */}
              {showNotificationModal && (
                <div className="absolute right-0 mt-2 w-80 glass border border-slate-800 rounded-xl shadow-xl z-50 p-4 animate-slide-in">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                    <span className="text-xs font-bold text-slate-200">Alertes IA & Notifications</span>
                    <span className="text-[10px] bg-hotelGold-500/20 text-hotelGold-400 px-2 py-0.5 rounded-full font-bold">
                      {iaAlerts.length} suggestions
                    </span>
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {iaAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-hotelGold-500/20 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${
                            alert.type === "warning" ? "text-red-400" : "text-hotelGold-400"
                          }`}>
                            {alert.title}
                          </span>
                          <span className="text-[9px] text-slate-500">{alert.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-tight">
                          {alert.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Status / Cloud Indicator */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[10px] text-emerald-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Cloud Sync</span>
            </div>
          </div>
        </header>

        {/* Content Pane */}
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
