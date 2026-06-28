"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { MessageSquareCode, Send, Sparkles, MessageSquare, Copy, Check, Share2 } from "lucide-react";

export default function ConciergePage() {
  const { chatMessages, addChatMessage } = useApp();
  const [inputText, setInputText] = useState("");
  
  // WhatsApp Template Generator State
  const [clientName, setClientName] = useState("Amadou Diallo");
  const [roomNumber, setRoomNumber] = useState("301");
  const [templateType, setTemplateType] = useState("welcome");
  const [isCopied, setIsCopied] = useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    addChatMessage(inputText);
    setInputText("");
  };

  const getWhatsAppTemplate = () => {
    switch (templateType) {
      case "welcome":
        return `*Bonjour ${clientName}*,\n\nToute l'équipe du *Savana Palace* est ravie de vous accueillir ! Votre chambre *N° ${roomNumber}* est prête.\n\nVous pouvez effectuer votre Check-In Express en ligne en cliquant ici : https://hotelx.ai/checkin-express\n\nÀ très bientôt !`;
      case "invoice":
        return `*Bonjour ${clientName}*,\n\nNous vous remercions pour votre séjour chez nous. Votre facture de séjour pour la chambre *N° ${roomNumber}* est prête.\n\nVous pouvez la consulter et effectuer votre paiement sécurisé par Mobile Money en cliquant ici : https://hotelx.ai/invoice-checkout\n\nBon retour et à bientôt !`;
      case "feedback":
        return `*Cher ${clientName}*,\n\nVotre avis compte énormément pour nous. Comment s'est passé votre séjour en chambre *N° ${roomNumber}* ?\n\nPartagez votre expérience en 1 minute : https://hotelx.ai/feedback\n\nCordialement, Le Service Client.`;
      default:
        return "";
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(getWhatsAppTemplate());
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-slide-in h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div>
        <h2 className="font-serif text-3xl font-bold text-slate-100 tracking-wide">
          IA Concierge & WhatsApp Automatique
        </h2>
        <p className="text-xs text-slate-400 mt-1.5">
          Rédigez des réponses automatiques aux clients, planifiez vos messages et générez des templates d'envois WhatsApp.
        </p>
      </div>

      {/* Grid splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
        {/* Left: AI Chat Bot Panel (2 Cols) */}
        <div className="lg:col-span-2 glass rounded-2xl flex flex-col justify-between overflow-hidden h-full">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-900 bg-slate-900/20 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-hotelGold-500" /> Assistant Virtuel Concierge
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          {/* Messages Listing */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
              >
                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.sender === "user"
                      ? "bg-gradient-gold text-slate-950 font-semibold rounded-tr-none"
                      : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[9px] text-slate-500 mt-1 font-semibold">{msg.timestamp}</span>
              </div>
            ))}
          </div>

          {/* Form input */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-900 bg-slate-950/40 flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Posez une question ou demandez de rédiger un message..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-4 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
            />
            <button
              type="submit"
              className="bg-gradient-gold hover:opacity-90 text-slate-950 font-bold p-2.5 rounded-lg transition-all shadow-md"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right: WhatsApp Template Generator (1 Col) */}
        <div className="glass p-6 rounded-2xl flex flex-col justify-between h-full overflow-y-auto space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-hotelGold-500" /> WhatsApp Template Generator
            </h3>

            {/* Template Selection */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Type de Message</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "welcome", label: "Accueil" },
                  { id: "invoice", label: "Facture" },
                  { id: "feedback", label: "Avis" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTemplateType(item.id)}
                    className={`py-1.5 px-1 rounded-md text-[10px] font-bold border transition-all ${
                      templateType === item.id
                        ? "border-hotelGold-500 bg-hotelGold-500/10 text-hotelGold-400"
                        : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Client input */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Nom du client</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
              />
            </div>

            {/* Room input */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">N° Chambre</label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-hotelGold-500"
              />
            </div>

            {/* Generated Template Textarea */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Texte Généré</label>
              <textarea
                value={getWhatsAppTemplate()}
                readOnly
                rows={6}
                className="w-full bg-slate-950 border border-slate-900 rounded-lg p-3 text-xs text-slate-300 font-mono leading-relaxed focus:outline-none resize-none"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCopyToClipboard}
              className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 font-bold py-2.5 px-3 rounded-lg text-[10px] uppercase tracking-wide transition-colors"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-hotelGold-500" />}
              <span>{isCopied ? "Copié !" : "Copier"}</span>
            </button>

            <button
              onClick={() => alert("Simulation : Template envoyé à l'API WhatsApp Business.")}
              className="flex-1 flex items-center justify-center gap-1.5 bg-gradient-gold text-slate-950 font-bold py-2.5 px-3 rounded-lg text-[10px] uppercase tracking-wide hover:opacity-90 transition-opacity"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Envoyer API</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
