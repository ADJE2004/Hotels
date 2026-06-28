"use client";

import React, { useState, useRef } from "react";
import { useApp } from "@/context/AppContext";
import { UserCheck, Sparkles, Scan, FileText, CheckCircle2, Trash2 } from "lucide-react";

export default function CheckInExpressPage() {
  const { reservations, checkInGuest } = useApp();
  const [selectedResId, setSelectedResId] = useState("");
  
  // OCR Scan Simulation States
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState<"idle" | "scanning" | "done">("idle");
  
  // Scanned Details
  const [idType, setIdType] = useState("Passeport");
  const [idNumber, setIdNumber] = useState("");
  const [guestCountry, setGuestCountry] = useState("Sénégal");
  const [scannedName, setScannedName] = useState("");

  // Signature States
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Selected reservation details
  const selectedRes = reservations.find((r) => r.id === selectedResId);
  const pendingReservations = reservations.filter((r) => r.status === "Confirmed");

  // Simulate OCR Scan
  const handleSimulateScan = () => {
    if (!selectedRes) return;
    setIsScanning(true);
    setScanStep("scanning");

    setTimeout(() => {
      // Set simulated values after 2.5 seconds
      setIdNumber(`PASS-${Math.floor(100000 + Math.random() * 900000)}`);
      setGuestCountry(selectedRes.guestName.includes("Dubois") ? "France" : "Sénégal");
      setScannedName(selectedRes.guestName);
      setScanStep("done");
      setIsScanning(false);
    }, 2500);
  };

  // Signature Canvas Helpers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#dba74b"; // gold
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    const pos = getMousePos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = getMousePos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSignatureData(canvas.toDataURL());
  };

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Check if touch or mouse
    if ("touches" in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureData(null);
  };

  // Complete Check-in Submit
  const handleCheckInComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResId || !signatureData) return;
    checkInGuest(selectedResId, idType, idNumber, signatureData);
    
    // Reset states
    setSelectedResId("");
    setScanStep("idle");
    setIdNumber("");
    setScannedName("");
    setSignatureData(null);
  };

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Header */}
      <div>
        <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
          Check-In Express
        </h2>
        <p className="text-xs text-slate-400 mt-1.5">
          Numérisation de documents d'identité, OCR IA et signature électronique pour un accueil sans attente.
        </p>
      </div>

      {/* Grid panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Reservation Selection and Document Scan */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Selection */}
          <div className="glass p-6 rounded-2xl space-y-5">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <UserCheck className="w-4.5 h-4.5 text-hotelGold-500" /> 1. Sélectionner la Réservation
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                Arrivées Attendues (Non Enregistrées)
              </label>
              <select
                value={selectedResId}
                onChange={(e) => {
                  setSelectedResId(e.target.value);
                  setScanStep("idle");
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
              >
                <option value="">-- Choisir une réservation confirmée --</option>
                {pendingReservations.map((res) => (
                  <option key={res.id} value={res.id} className="bg-slate-950">
                    {res.guestName} - Chambre {res.roomNumber} (Conf: {res.id})
                  </option>
                ))}
              </select>
            </div>

            {selectedRes && (
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-900 grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Client</span>
                  <p className="font-bold text-slate-200 mt-0.5">{selectedRes.guestName}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Chambre</span>
                  <p className="font-bold text-slate-200 mt-0.5">N° {selectedRes.roomNumber}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Dates Séjour</span>
                  <p className="font-medium text-slate-300 mt-0.5">
                    {selectedRes.checkInDate} au {selectedRes.checkOutDate}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Scan document */}
          {selectedRes && (
            <div className="glass p-6 rounded-2xl space-y-6">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Scan className="w-4.5 h-4.5 text-hotelGold-500" /> 2. Numérisation Pièce d'Identité (OCR IA)
              </h3>

              {scanStep === "idle" && (
                <div className="border border-dashed border-slate-800 rounded-xl p-8 text-center bg-slate-900/10 hover:bg-slate-900/30 transition-all flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-hotelGold-500/10 text-hotelGold-400 flex items-center justify-center mb-3">
                    <Scan className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-300 font-semibold mb-2">Simuler le scan de la pièce d'identité</p>
                  <p className="text-[10px] text-slate-500 max-w-sm mb-4">
                    Placez le passeport ou la carte d'identité sous le lecteur pour extraire automatiquement les coordonnées.
                  </p>
                  <button
                    onClick={handleSimulateScan}
                    type="button"
                    className="bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-hotelGold-500/35 text-slate-200 font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wide transition-all"
                  >
                    Lancer le Scan Optique
                  </button>
                </div>
              )}

              {scanStep === "scanning" && (
                <div className="border border-slate-800 rounded-xl p-10 text-center bg-slate-900/10 flex flex-col items-center justify-center relative overflow-hidden h-60">
                  {/* Glowing Laser Scan Bar */}
                  <div className="absolute left-0 right-0 h-1 bg-gradient-gold shadow-lg shadow-hotelGold-500/50 animate-bounce top-1/2" />
                  <div className="w-12 h-12 rounded-full bg-hotelGold-500/10 text-hotelGold-400 flex items-center justify-center mb-3 animate-pulse">
                    <Scan className="w-6 h-6 animate-spin" />
                  </div>
                  <p className="text-xs text-hotelGold-400 font-bold tracking-widest uppercase">Analyse OCR en cours...</p>
                  <p className="text-[10px] text-slate-500 mt-2">Extraction des données cryptographiques de la pièce</p>
                </div>
              )}

              {scanStep === "done" && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4" /> Données extraites avec succès par l'OCR
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Type de document</label>
                      <select
                        value={idType}
                        onChange={(e) => setIdType(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-slate-200 focus:outline-none"
                      >
                        <option value="Passeport">Passeport</option>
                        <option value="CNI">Carte Nationale d'Identité (CNI)</option>
                        <option value="Permis">Permis de Conduire</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Numéro du document</label>
                      <input
                        type="text"
                        value={idNumber}
                        onChange={(e) => setIdNumber(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Nom Extrait</label>
                      <input
                        type="text"
                        value={scannedName}
                        onChange={(e) => setScannedName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-slate-200 focus:outline-none"
                        disabled
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Pays d'Émission</label>
                      <input
                        type="text"
                        value={guestCountry}
                        onChange={(e) => setGuestCountry(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => setScanStep("idle")}
                      type="button"
                      className="text-xs text-red-400 font-bold hover:text-red-300 flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Recommencer la capture
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column: Digital Signature and Submission */}
        {selectedRes && scanStep === "done" && (
          <div className="glass p-6 rounded-2xl flex flex-col justify-between h-[450px] animate-slide-in">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-hotelGold-500" /> 3. Signature Numérique
              </h3>
              
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Veuillez signer électroniquement dans le cadre ci-dessous pour accepter les conditions d'hébergement.
              </p>

              {/* Drawing area */}
              <div className="relative border border-slate-800 rounded-xl bg-slate-950 overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={280}
                  height={180}
                  className="w-full h-44 cursor-crosshair touch-none"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                />
                
                <button
                  type="button"
                  onClick={clearSignature}
                  className="absolute right-3 bottom-3 p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 transition-colors"
                  title="Effacer la signature"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleCheckInComplete} className="pt-6">
              <button
                type="submit"
                disabled={!signatureData}
                className={`w-full font-bold py-3.5 px-4 rounded-lg text-xs uppercase tracking-wider transition-opacity shadow-lg ${
                  signatureData
                    ? "bg-gradient-gold text-slate-950 hover:opacity-90 shadow-hotelGold-500/10 cursor-pointer"
                    : "bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed shadow-none"
                }`}
              >
                Valider l'Enregistrement (Check-In)
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
