"use client";

import React, { useState } from "react";
import { useApp, RoomStatus, Room } from "@/context/AppContext";
import { Sparkles, Check, AlertTriangle, Hammer, Filter, Plus, ChevronDown } from "lucide-react";

export default function RoomsPage() {
  const { rooms, activeHotel, currentUser, updateRoomStatus, applyDynamicPricing, addRoom } = useApp();
  const [selectedFloor, setSelectedFloor] = useState<number | "All">("All");
  const [selectedStatus, setSelectedStatus] = useState<RoomStatus | "All">("All");

  // Modal State (édition)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [newStatus, setNewStatus] = useState<RoomStatus>("Clean");
  const [newPrice, setNewPrice] = useState<number>(0);

  // Modal State (création — Admin uniquement)
  const [isAddingRoom, setIsAddingRoom] = useState(false);
  const [newRoomNumber, setNewRoomNumber] = useState("");
  const [newRoomFloor, setNewRoomFloor] = useState(1);
  const [newRoomPrice, setNewRoomPrice] = useState(75000);
  const [newRoomTypeId, setNewRoomTypeId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isAdmin = currentUser?.role === "Admin";

  // Filters
  const filteredRooms = rooms.filter((r) => {
    const floorMatch = selectedFloor === "All" || r.floor === selectedFloor;
    const statusMatch = selectedStatus === "All" || r.status === selectedStatus;
    return floorMatch && statusMatch;
  });

  const getStatusStyle = (status: RoomStatus) => {
    switch (status) {
      case "Clean":
        return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
      case "Dirty":
        return "bg-amber-500/10 border-amber-500/30 text-amber-400";
      case "Occupied":
        return "bg-sky-500/10 border-sky-500/30 text-sky-400";
      case "Maintenance":
        return "bg-red-500/10 border-red-500/30 text-red-400";
    }
  };

  const getStatusIcon = (status: RoomStatus) => {
    switch (status) {
      case "Clean":
        return <Check className="w-4.5 h-4.5" />;
      case "Dirty":
        return <AlertTriangle className="w-4.5 h-4.5" />;
      case "Occupied":
        return <Sparkles className="w-4.5 h-4.5" />;
      case "Maintenance":
        return <Hammer className="w-4.5 h-4.5" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      maximumFractionDigits: 0,
    }).format(amount).replace("XOF", "FCFA");
  };

  // ----- Édition d'une chambre existante -----
  const handleOpenEditModal = (room: Room) => {
    setEditingRoom(room);
    setNewStatus(room.status);
    setNewPrice(room.currentPrice);
  };

  const handleSaveRoomDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRoom) {
      if (newStatus !== editingRoom.status) {
        await updateRoomStatus(editingRoom.id, newStatus);
      }
      if (newPrice !== editingRoom.currentPrice) {
        await applyDynamicPricing(editingRoom.id, newPrice);
      }
      setEditingRoom(null);
    }
  };

  // ----- Création d'une nouvelle chambre (Admin uniquement) -----
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!newRoomNumber.trim()) {
      setFormError("Le numéro de chambre est obligatoire.");
      return;
    }
    if (!newRoomTypeId) {
      setFormError("Sélectionnez un type de chambre.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addRoom({
        typeId: newRoomTypeId,
        number: newRoomNumber.trim(),
        floor: newRoomFloor,
        basePrice: newRoomPrice,
      });
      setIsAddingRoom(false);
      setNewRoomNumber("");
      setNewRoomFloor(1);
      setNewRoomPrice(75000);
      setNewRoomTypeId(""); // Remise à zéro complète pour éviter les conflits
    } catch (err: any) {
      setFormError(err?.message || "Erreur lors de la création de la chambre.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
            Gestion des Chambres
          </h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Suivi des statuts, nettoyage et contrôle des prix • Établissement :{" "}
            <span className="text-hotelGold-400 font-semibold">{activeHotel.name}</span>
          </p>
        </div>

        {/* Bouton "Ajouter une chambre" — visible uniquement pour l'Admin */}
        {isAdmin && (
          <button
            onClick={() => setIsAddingRoom(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-gold text-slate-950 font-bold text-xs rounded-lg hover:opacity-90 transition-opacity shadow-lg shadow-hotelGold-500/10 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            Ajouter une chambre
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="glass p-5 rounded-2xl flex flex-wrap gap-5 items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4.5 h-4.5 text-hotelGold-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Filtrer par :</span>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Étage</span>
            <select
              value={selectedFloor}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedFloor(val === "All" ? "All" : parseInt(val));
              }}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer font-bold"
            >
              <option value="All" className="bg-slate-950">Tous</option>
              <option value={1} className="bg-slate-950">1er Étage</option>
              <option value={2} className="bg-slate-950">2ème Étage</option>
              <option value={3} className="bg-slate-950">3ème Étage</option>
              <option value={4} className="bg-slate-950">4ème Étage</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Statut</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer font-bold"
            >
              <option value="All" className="bg-slate-950">Tous</option>
              <option value="Clean" className="bg-slate-950">Propre (Clean)</option>
              <option value="Dirty" className="bg-slate-950">Sale (Dirty)</option>
              <option value="Occupied" className="bg-slate-950">Occupée (Occupied)</option>
              <option value="Maintenance" className="bg-slate-950">Maintenance</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-[10px] font-bold text-slate-400">
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Clean</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Dirty</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Occupied</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Maint.</div>
        </div>
      </div>

      {/* Grid Rooms */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {filteredRooms.map((room) => (
          <div
            key={room.id}
            onClick={() => handleOpenEditModal(room)}
            className={`cursor-pointer rounded-2xl border p-5 transition-all duration-300 hover:scale-[1.03] flex flex-col justify-between h-44 ${getStatusStyle(
              room.status
            )} ${room.status === "Occupied" ? "" : "hover:border-hotelGold-500/50"}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 leading-none">Chambre</p>
                <h3 className="font-serif text-2xl font-black mt-1 tracking-wide text-slate-100">
                  {room.number}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/40">
                {getStatusIcon(room.status)}
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                {room.type}
              </p>
              <p className="text-[9px] text-slate-500 mt-0.5">Étage {room.floor}</p>
            </div>

            <div className="border-t border-slate-900 pt-3 mt-3 flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Tarif / Nuit</span>
              <span className="text-xs font-black text-slate-200">
                {formatCurrency(room.currentPrice)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal — Édition d'une chambre */}
      {editingRoom && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-gold w-full max-w-md p-6 rounded-2xl shadow-xl animate-slide-in relative">
            <h3 className="font-serif text-xl font-bold text-slate-100 mb-6">
              Mise à jour Chambre {editingRoom.number}
            </h3>

            <form onSubmit={handleSaveRoomDetails} className="space-y-5">
              <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-900">
                <span className="text-[10px] text-slate-500 font-bold uppercase block">Type de Chambre</span>
                <span className="text-xs text-slate-200 font-bold mt-1 block">{editingRoom.type}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Changer le Statut
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as RoomStatus)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                >
                  <option value="Clean" className="bg-slate-950">Propre (Clean)</option>
                  <option value="Dirty" className="bg-slate-950">Sale (Dirty)</option>
                  <option value="Occupied" className="bg-slate-950">Occupée (Occupied)</option>
                  <option value="Maintenance" className="bg-slate-950">Maintenance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Ajuster le Tarif (FCFA)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-xs text-slate-500 font-bold">FCFA</span>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-14 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs text-slate-400 rounded-lg hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-gold text-slate-950 font-bold text-xs rounded-lg hover:opacity-90 transition-opacity shadow-lg shadow-hotelGold-500/10"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal — Création d'une nouvelle chambre (Admin uniquement) */}
      {isAddingRoom && isAdmin && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-gold w-full max-w-md p-6 rounded-2xl shadow-xl animate-slide-in relative">
            <h3 className="font-serif text-xl font-bold text-slate-100 mb-6">
              Ajouter une nouvelle chambre
            </h3>

            <form onSubmit={handleCreateRoom} className="space-y-5">
              {formError && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-lg p-3">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Numéro de chambre
                </label>
                <input
                  type="text"
                  value={newRoomNumber}
                  onChange={(e) => setNewRoomNumber(e.target.value)}
                  placeholder="ex: 105"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Type de chambre (Admin)
                </label>
                <div className="relative">
                  <select
                    value={newRoomTypeId}
                    onChange={(e) => setNewRoomTypeId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-4 pr-10 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500 appearance-none cursor-pointer"
                    required
                  >
                    <option value="" className="bg-slate-950">-- Choisir un type --</option>
                    <option value="00000000-0000-0000-0001-000000000001" className="bg-slate-950">Chambre Standard</option>
                    <option value="00000000-0000-0000-0001-000000000002" className="bg-slate-950">Chambre Deluxe</option>
                    <option value="00000000-0000-0000-0001-000000000003" className="bg-slate-950">Suite Royale</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Sélectionnez le type pour attribuer automatiquement le bon UUID à cette chambre.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Étage
                </label>
                <input
                  type="number"
                  value={newRoomFloor}
                  onChange={(e) => setNewRoomFloor(parseInt(e.target.value) || 1)}
                  min={1}
                  max={20}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Tarif de base (FCFA)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-xs text-slate-500 font-bold">FCFA</span>
                  <input
                    type="number"
                    value={newRoomPrice}
                    onChange={(e) => setNewRoomPrice(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-14 pr-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingRoom(false);
                    setFormError(null);
                  }}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs text-slate-400 rounded-lg hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
                  disabled={isSubmitting}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-gradient-gold text-slate-950 font-bold text-xs rounded-lg hover:opacity-90 transition-opacity shadow-lg shadow-hotelGold-500/10 disabled:opacity-50"
                >
                  {isSubmitting ? "Création..." : "Créer la chambre"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}