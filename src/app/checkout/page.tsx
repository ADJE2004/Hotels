"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { UserX, CreditCard, DollarSign, Wallet, FileText, CheckCircle2, Loader2, Download } from "lucide-react";

export default function CheckOutPage() {
  const { reservations, checkOutGuest, activeHotel, rooms } = useApp();
  const [selectedResId, setSelectedResId] = useState("");
  
  // Payment States
  const [paymentMethod, setPaymentMethod] = useState("Orange Money");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "sending" | "pending_pin" | "completed">("idle");
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  const [billInvoiceId, setBillInvoiceId] = useState("");

  const activeStays = reservations.filter((r) => r.status === "CheckedIn");
  const selectedRes = reservations.find((r) => r.id === selectedResId);

  // Calculations for selected reservation
const room = selectedRes ? rooms.find((r) => r.number === selectedRes.roomNumber) : null;  const pricePerNight = room ? room.currentPrice : 75000;
  
  const d1 = selectedRes ? new Date(selectedRes.checkInDate) : new Date();
  const d2 = selectedRes ? new Date(selectedRes.checkOutDate) : new Date();
  const nightsCount = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
  const subtotal = selectedRes ? Math.round(selectedRes.totalAmount / 1.18) : 0;
  const vat = selectedRes ? selectedRes.totalAmount - subtotal : 0;
  const balanceOutstanding = selectedRes ? selectedRes.totalAmount - selectedRes.paidAmount : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      maximumFractionDigits: 0,
    }).format(amount).replace("XOF", "FCFA");
  };

  // Simulate Mobile Money flow
  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRes) return;

    if (paymentMethod === "Orange Money" || paymentMethod === "MTN Mobile Money" || paymentMethod === "Wave") {
      setPaymentStatus("sending");
      
      // Step 1: Send push notification to user phone
      setTimeout(() => {
        setPaymentStatus("pending_pin");
        
        // Step 2: Simulate client typing PIN on their phone
        setTimeout(() => {
          setPaymentStatus("completed");
          const invoiceNum = `fact-${Math.floor(100 + Math.random() * 900)}`;
          setBillInvoiceId(invoiceNum);
          
          // Execute state update
          checkOutGuest(selectedRes.id, paymentMethod, balanceOutstanding);
          setCheckoutComplete(true);
        }, 3000);
      }, 2000);
    } else {
      // Cash or Credit Card direct checkout
      setPaymentStatus("completed");
      const invoiceNum = `fact-${Math.floor(100 + Math.random() * 900)}`;
      setBillInvoiceId(invoiceNum);
      checkOutGuest(selectedRes.id, paymentMethod, balanceOutstanding);
      setCheckoutComplete(true);
    }
  };

  const handlePrintMockInvoice = () => {
    if (!selectedRes) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Facture ${billInvoiceId}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
            .title { font-size: 28px; font-weight: bold; }
            .hotel-info { text-align: right; }
            .meta { display: flex; justify-content: space-between; margin-bottom: 30px; }
            table { w-full; width: 100%; border-collapse: collapse; margin-bottom: 40px; }
            th { border-bottom: 1px solid #333; padding: 10px; text-align: left; font-weight: bold; }
            td { padding: 12px 10px; border-bottom: 1px dashed #ddd; }
            .totals { display: flex; flex-direction: column; align-items: flex-end; font-size: 14px; }
            .total-row { display: flex; width: 300px; justify-content: space-between; margin-bottom: 8px; }
            .grand-total { font-size: 18px; font-weight: bold; border-top: 2px solid #333; padding-top: 8px; margin-top: 8px; }
            .footer { margin-top: 80px; text-align: center; font-size: 12px; color: #777; border-top: 1px solid #eee; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="title">HOTELX AI PMS</div>
              <div>Facture officielle</div>
            </div>
            <div class="hotel-info">
              <h3>${activeHotel.name}</h3>
              <p>${activeHotel.location}</p>
            </div>
          </div>

          <div class="meta">
            <div>
              <strong>Facturé à :</strong><br/>
              ${selectedRes.guestName}<br/>
              Chambre : ${selectedRes.roomNumber}<br/>
              Séjour : ${selectedRes.checkInDate} au ${selectedRes.checkOutDate}
            </div>
            <div style="text-align: right;">
              <strong>Facture N° :</strong> ${billInvoiceId}<br/>
              <strong>Date :</strong> ${new Date().toLocaleDateString()}<br/>
              <strong>Méthode de Paiement :</strong> ${paymentMethod}<br/>
              <strong>Statut :</strong> PAYÉ
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Quantité</th>
                <th>Prix Unitaire</th>
                <th style="text-align: right;">Montant Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Séjour en chambre ${selectedRes.roomNumber} (${room?.type})</td>
                <td>${nightsCount} nuits</td>
                <td>${formatCurrency(pricePerNight)}</td>
                <td style="text-align: right;">${formatCurrency(selectedRes.totalAmount)}</td>
              </tr>
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row">
              <span>Sous-Total (TVA exclue) :</span>
              <span>${formatCurrency(subtotal)}</span>
            </div>
            <div class="total-row">
              <span>TVA (18%) :</span>
              <span>${formatCurrency(vat)}</span>
            </div>
            <div class="total-row grand-total">
              <strong>Montant Total Payé :</strong>
              <strong>${formatCurrency(selectedRes.totalAmount)}</strong>
            </div>
          </div>

          <div class="footer">
            <p>Merci pour votre séjour au ${activeHotel.name}. À bientôt !</p>
            <p>Document généré électroniquement par HotelX PMS Cloud.</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleResetCheckout = () => {
    setSelectedResId("");
    setCheckoutComplete(false);
    setPaymentStatus("idle");
    setPhoneNumber("");
  };

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Header */}
      <div>
        <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
          Départ & Facturation (Check-Out)
        </h2>
        <p className="text-xs text-slate-400 mt-1.5">
          Clôture de séjour, encaissement multi-canal par Mobile Money et téléchargement de facture PDF.
        </p>
      </div>

      {/* Grid columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left pane: Guest Selection and Invoice Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass p-6 rounded-2xl space-y-5">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <UserX className="w-4.5 h-4.5 text-hotelGold-500" /> 1. Sélectionner le Client pour le Départ
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                Clients Présents (Checked-In)
              </label>
              <select
                value={selectedResId}
                onChange={(e) => {
                  setSelectedResId(e.target.value);
                  setCheckoutComplete(false);
                  setPaymentStatus("idle");
                }}
                disabled={checkoutComplete}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500 disabled:opacity-50"
              >
                <option value="">-- Choisir un client présent --</option>
                {activeStays.map((res) => (
                  <option key={res.id} value={res.id} className="bg-slate-950">
                    {res.guestName} (Ch. {res.roomNumber})
                  </option>
                ))}
              </select>
            </div>

            {selectedRes && (
              <div className="border-t border-slate-900 pt-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Détail de la Facture</h4>
                
                <div className="bg-slate-900/40 border border-slate-900 rounded-xl p-5 space-y-3.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Chambre N° {selectedRes.roomNumber} ({room?.type})</span>
                    <span className="font-semibold text-slate-200">{formatCurrency(selectedRes.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 italic pl-3">
                    <span>{nightsCount} nuits x {formatCurrency(pricePerNight)}/nuit</span>
                    <span>TVA 18% incluse</span>
                  </div>

                  <div className="border-t border-slate-900/60 pt-3 flex justify-between">
                    <span className="text-slate-500 font-medium">Acomptes déjà versés</span>
                    <span className="font-semibold text-emerald-400">-{formatCurrency(selectedRes.paidAmount)}</span>
                  </div>

                  <div className="border-t border-slate-800 pt-3 flex justify-between text-sm font-bold text-slate-100">
                    <span className="text-hotelGold-500">Reste à payer (Solde)</span>
                    <span className="text-hotelGold-400 font-black">{formatCurrency(balanceOutstanding)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right pane: Payment simulation & PDF download */}
        {selectedRes && (
          <div className="glass p-6 rounded-2xl flex flex-col justify-between min-h-[380px] relative overflow-hidden">
            {!checkoutComplete ? (
              <form onSubmit={handleSimulatePayment} className="h-full flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Wallet className="w-4.5 h-4.5 text-hotelGold-500" /> 2. Mode d'Encaissement
                  </h3>

                  <div className="grid grid-cols-2 gap-2">
                    {["Orange Money", "Wave", "MTN Mobile Money", "Carte Bancaire"].map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 px-1 text-center rounded-lg text-[10px] font-bold border transition-all ${
                          paymentMethod === method
                            ? "border-hotelGold-500 bg-hotelGold-500/10 text-hotelGold-400"
                            : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>

                  {/* Mobile Money Details */}
                  {(paymentMethod === "Orange Money" || paymentMethod === "MTN Mobile Money" || paymentMethod === "Wave") && (
                    <div className="space-y-2.5 animate-slide-in">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">
                        Numéro Mobile Money (Client)
                      </label>
                      <input
                        type="text"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Ex: +221 77 123 4567"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
                        required
                      />
                      <p className="text-[9px] text-slate-500 leading-normal">
                        L'IA enverra une invite de paiement USSD directe sur le mobile du client pour confirmation.
                      </p>
                    </div>
                  )}
                </div>

                {/* Progress Indicators */}
                {paymentStatus === "sending" && (
                  <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-3 text-xs text-hotelGold-400 font-semibold animate-pulse">
                    <Loader2 className="w-4 h-4 animate-spin text-hotelGold-500" />
                    <span>Envoi du push de facturation...</span>
                  </div>
                )}

                {paymentStatus === "pending_pin" && (
                  <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-850 flex items-center gap-3 text-xs text-amber-400 font-semibold">
                    <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                    <span>Attente validation PIN par le client...</span>
                  </div>
                )}

                {paymentStatus === "idle" && (
                  <button
                    type="submit"
                    className="w-full bg-gradient-gold hover:opacity-90 text-slate-950 font-bold py-3.5 px-4 rounded-lg text-xs uppercase tracking-wider transition-opacity shadow-lg shadow-hotelGold-500/10"
                  >
                    Procéder au Paiement ({formatCurrency(balanceOutstanding)})
                  </button>
                )}
              </form>
            ) : (
              <div className="h-full flex flex-col justify-between space-y-6 text-center py-4 animate-slide-in">
                <div className="space-y-4 flex flex-col items-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mb-2">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-slate-100">Check-Out Validé !</h3>
                  <p className="text-xs text-slate-400 max-w-xs leading-normal">
                    La chambre {selectedRes.roomNumber} est libérée et mise en statut <strong>Sale</strong> pour le ménage. Le paiement a été encaissé avec succès.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    onClick={handlePrintMockInvoice}
                    className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 font-bold py-3 px-4 rounded-lg text-xs uppercase tracking-wide transition-colors"
                  >
                    <Download className="w-4 h-4 text-hotelGold-500" /> Facture PDF (Imprimer)
                  </button>

                  <button
                    onClick={handleResetCheckout}
                    className="w-full text-xs text-slate-500 hover:text-slate-300 font-semibold transition-colors"
                  >
                    Retour aux départs
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
