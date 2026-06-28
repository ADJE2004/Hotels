"use client";

import React, { useState } from "react";
import { useApp, RoomStatus } from "@/context/AppContext";
import { Sparkles, Check, AlertTriangle, Hammer, Brush, Plus, User, Info } from "lucide-react";

export default function HousekeepingPage() {
  const {
    housekeepingTasks,
    rooms,
    updateHousekeepingTask,
    addHousekeepingTask,
    updateRoomStatus,
    activeHotel
  } = useApp();

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState(""); // <-- était selectedRoomNumber
  const [assignedTo, setAssignedTo] = useState("Mariama");
  const [notes, setNotes] = useState("");

  const dirtyRooms = rooms.filter((r) => r.status === "Dirty");
  const housekeepers = ["Mariama Diarra", "Saliou Diallo", "Fanta Sow", "Abdoulaye Ndiaye"];

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomId) return;

    await addHousekeepingTask({
      roomId: selectedRoomId, // <-- corrigé : envoie bien roomId maintenant
      assignedTo,
      notes,
    });

    // Reset Form
    setSelectedRoomId("");
    setNotes("");
    setShowAssignModal(false);
  };

  const getTaskStatusStyle = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "In Progress":
        return "bg-sky-500/10 text-sky-400 border border-sky-500/20";
      case "Cleaned":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      default:
        return "bg-slate-900 text-slate-500 border border-slate-800";
    }
  };

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
            Housekeeping Mobile & Entretien
          </h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Suivi des tâches de nettoyage, répartition du personnel et coordination en temps réel • Établissement :{" "}
            <span className="text-hotelGold-400 font-semibold">{activeHotel.name}</span>
          </p>
        </div>

        <button
          onClick={() => setShowAssignModal(true)}
          className="flex items-center gap-2 bg-gradient-gold hover:opacity-90 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider transition-opacity shadow-lg shadow-hotelGold-500/10"
        >
          <Plus className="w-4 h-4" /> Assigner un Nettoyage
        </button>
      </div>

      {/* Housekeeping Tasks Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Active tasks listing */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass rounded-2xl overflow-hidden shadow-xl">
            <div className="p-5 border-b border-slate-900 bg-slate-900/20 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Tâches en Cours</span>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold">
                {housekeepingTasks.filter((t) => t.status !== "Cleaned").length} actives
              </span>
            </div>

            {housekeepingTasks.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                Aucune tâche d'entretien active pour le moment.
              </div>
            ) : (
              <div className="divide-y divide-slate-900">
                {housekeepingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-900/10 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-black text-sm text-slate-200 bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded">
                          Chambre {task.roomNumber}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${getTaskStatusStyle(task.status)}`}>
                          {task.status === "Pending" ? "En Attente" : task.status === "In Progress" ? "En Cours" : "Terminée"}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] text-slate-400 font-semibold">
                        <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-hotelGold-500" /> {task.assignedTo}</span>
                        {task.notes && <span className="flex items-center gap-1"><Info className="w-3.5 h-3.5 text-slate-500" /> {task.notes}</span>}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {task.status === "Pending" && (
                        <button
                          onClick={() => updateHousekeepingTask(task.id, "In Progress")}
                          className="bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-sky-500/30 text-slate-300 font-bold px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-wide transition-all"
                        >
                          Démarrer le ménage
                        </button>
                      )}
                      {task.status === "In Progress" && (
                        <button
                          onClick={() => updateHousekeepingTask(task.id, "Cleaned")}
                          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-wide transition-colors shadow-lg shadow-emerald-500/10"
                        >
                          Marquer comme Propre
                        </button>
                      )}
                      {task.status === "Cleaned" && (
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Chambre Propre (Synchro PMS)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Mobile Housekeeping Simulation Box */}
        <div className="glass p-6 rounded-2xl flex flex-col justify-between h-[450px]">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Brush className="w-4.5 h-4.5 text-hotelGold-500" /> Statut Rapide Chambres Sales
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Voici les chambres signalées comme sales au PMS suite aux départs. Assurez-vous d'affecter une gouvernante.
            </p>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {rooms
                .filter((r) => r.status === "Dirty")
                .map((room) => (
                  <div
                    key={room.id}
                    className="p-3 rounded-lg bg-slate-900/60 border border-slate-850 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-200">Chambre {room.number}</span>
                      <p className="text-[10px] text-slate-500 font-semibold">{room.type}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedRoomId(room.id); // <-- corrigé : room.id, pas room.number
                        setShowAssignModal(true);
                      }}
                      className="bg-hotelGold-500 hover:opacity-90 text-slate-950 font-bold px-2 py-1 rounded text-[9px] uppercase tracking-wide transition-opacity"
                    >
                      Affecter
                    </button>
                  </div>
                ))}
              {rooms.filter((r) => r.status === "Dirty").length === 0 && (
                <p className="text-[10px] text-slate-500 italic text-center py-4">Toutes les chambres libérées sont propres.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Housekeeping Assignment Form Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-gold w-full max-w-md p-6 rounded-2xl shadow-xl animate-slide-in relative">
            <h3 className="font-serif text-xl font-bold text-slate-100 mb-6">
              Assigner Tâche de Nettoyage
            </h3>

            <form onSubmit={handleCreateTask} className="space-y-4">
              {/* Select Room */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Sélectionner la Chambre
                </label>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                  required
                >
                  <option value="">-- Choisir la chambre --</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id} className="bg-slate-950">
                      Chambre {r.number} - {r.type} ({r.status})
                    </option>
                  ))}
                </select>
              </div>

              {/* Assign To Housekeeper */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Gouvernante Assignée
                </label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                  required
                >
                  {housekeepers.map((hk) => (
                    <option key={hk} value={hk} className="bg-slate-950">
                      {hk}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Instructions / Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Draps de rechange, shampoing à rajouter..."
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500 resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs text-slate-400 rounded-lg hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-gold text-slate-950 font-bold text-xs rounded-lg hover:opacity-90 transition-opacity shadow-lg shadow-hotelGold-500/10"
                >
                  Assigner la tâche
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
