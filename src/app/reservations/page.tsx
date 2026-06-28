"use client";

import React, { useState } from "react";
import { useApp, Reservation } from "@/context/AppContext";
import { CalendarDays, Plus, User, Mail, Phone, Calendar, Eye } from "lucide-react";

export default function ReservationsPage() {
  const {
    reservations,
    rooms,
    customers,
    addReservation,
    activeHotel
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);

  // New Reservation Form State
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCountry, setGuestCountry] = useState("Sénégal");
  const [roomId, setRoomId] = useState(""); // <-- était "roomNumber"
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");

  const availableRooms = rooms.filter((r) => r.status === "Clean");

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Check if we need to create a customer
    const existingCustomer = customers.find((c) => c.name.toLowerCase() === guestName.toLowerCase());
    const guestId = existingCustomer ? existingCustomer.id : `c-${Date.now()}`;

    // 2. Add Reservation — on envoie bien roomId (UUID), pas roomNumber
    await addReservation({
      hotelId: activeHotel.id,
      guestId,
      guestName,
      roomId,
      checkInDate,
      checkOutDate,
    });

    // Reset Form
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    setRoomId("");
    setCheckInDate("");
    setCheckOutDate("");
    setShowAddModal(false);
  };

  const getStatusBadgeClass = (status: Reservation["status"]) => {
    switch (status) {
      case "Confirmed":
        return "bg-hotelGold-500/10 text-hotelGold-400 border-hotelGold-500/20";
      case "CheckedIn":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "CheckedOut":
        return "bg-slate-900 text-slate-500 border-slate-800";
      case "Cancelled":
        return "bg-red-500/10 text-red-400 border-red-500/20";
    }
  };

  const getStatusText = (status: Reservation["status"]) => {
    switch (status) {
      case "Confirmed":
        return "Confirmée";
      case "CheckedIn":
        return "En Chambre";
      case "CheckedOut":
        return "Départ Effectué";
      case "Cancelled":
        return "Annulée";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      maximumFractionDigits: 0,
    }).format(amount).replace("XOF", "FCFA");
  };

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
            Planning des Réservations
          </h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Historique et enregistrement des séjours clients • Établissement :{" "}
            <span className="text-hotelGold-400 font-semibold">{activeHotel.name}</span>
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-gradient-gold hover:opacity-90 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider transition-opacity shadow-lg shadow-hotelGold-500/10"
        >
          <Plus className="w-4 h-4" /> Créer une Réservation
        </button>
      </div>

      {/* Main Table */}
      <div className="glass rounded-2xl overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-900 bg-slate-900/20 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Réservations Enregistrées</span>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold">
            {reservations.length} au total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-900 text-slate-400 font-bold uppercase tracking-wider bg-slate-950/20">
                <th className="py-4 px-6">ID Réser.</th>
                <th className="py-4 px-6">Nom du Client</th>
                <th className="py-4 px-6">N° Chambre</th>
                <th className="py-4 px-6">Check-In</th>
                <th className="py-4 px-6">Check-Out</th>
                <th className="py-4 px-6">Montant Total</th>
                <th className="py-4 px-6">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {reservations.map((res) => (
                <tr key={res.id} className="hover:bg-slate-900/30 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-hotelGold-500">{res.id}</td>
                  <td className="py-4 px-6 font-bold text-slate-200">{res.guestName}</td>
                  <td className="py-4 px-6">
                    <span className="bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded font-bold font-mono">
                      {res.roomNumber}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-medium text-slate-400">{res.checkInDate}</td>
                  <td className="py-4 px-6 font-medium text-slate-400">{res.checkOutDate}</td>
                  <td className="py-4 px-6 font-black text-slate-200">
                    {formatCurrency(res.totalAmount)}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(res.status)}`}>
                      {getStatusText(res.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Form Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-gold w-full max-w-lg p-6 rounded-2xl shadow-xl animate-slide-in relative max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-xl font-bold text-slate-100 mb-6">
              Créer une Nouvelle Réservation
            </h3>

            <form onSubmit={handleCreateReservation} className="space-y-4">
              {/* Client Name */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Nom Complet du Client
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Ex: Amadou Diallo"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                    required
                  />
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="client@mail.com"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Téléphone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+221 77..."
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Date d'Arrivée (Check-In)
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Date de Départ (Check-Out)
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Room select — utilise maintenant r.id, pas r.number */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Sélectionner une Chambre Propre Disponible
                </label>
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                  required
                >
                  <option value="">-- Choisir une chambre disponible --</option>
                  {availableRooms.map((r) => (
                    <option key={r.id} value={r.id} className="bg-slate-950">
                      Chambre {r.number} ({r.type}) - {formatCurrency(r.currentPrice)}/nuit
                    </option>
                  ))}
                </select>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs text-slate-400 rounded-lg hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-gold text-slate-950 font-bold text-xs rounded-lg hover:opacity-90 transition-opacity shadow-lg shadow-hotelGold-500/10"
                >
                  Confirmer la Réservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
