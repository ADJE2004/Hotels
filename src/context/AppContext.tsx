"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { createHotelAction, getHotels as getHotelsAction } from "@/app/actions/hotels";

// Server Actions — connexion réelle à la BDD via Prisma
import {
  loginUser as loginUserAction,
  registerUser as registerUserAction,
} from "@/app/actions/auth";

import {
  createReservation as createReservationAction,
  checkInGuest as checkInGuestAction,
  checkOutGuest as checkOutGuestAction,
  getReservations as getReservationsAction,
  findOrCreateCustomer as findOrCreateCustomerAction,
  getCustomers as getCustomersAction,
} from "@/app/actions/reservations";

import {
  updateRoomStatus as updateRoomStatusAction,
  applyDynamicPricing as applyDynamicPricingAction,
  createRoom as createRoomAction,
  getRooms as getRoomsAction,
} from "@/app/actions/rooms";

import {
  addHousekeepingTask as addHousekeepingTaskAction,
  updateHousekeepingTask as updateHousekeepingTaskAction,
  getHousekeepingTasks as getHousekeepingTasksAction,
} from "@/app/actions/housekeeping";

// ============================================================
// Types
// ============================================================
export interface Hotel {
  id: string;
  name: string;
  location: string;
  currency: string;
  stars: number;
}

export type RoomStatus = "Clean" | "Dirty" | "Occupied" | "Maintenance";
export type RoomType = "Standard" | "Deluxe" | "Suite Executive" | "Presidential Suite";

export interface Room {
  id: string;
  number: string;
  type: RoomType;
  floor: number;
  status: RoomStatus;
  basePrice: number;
  currentPrice: number;
  housekeeper?: string;
}

export type ReservationStatus = "Confirmed" | "CheckedIn" | "CheckedOut" | "Cancelled";

export interface Reservation {
  id: string;
  hotelId: string;
  guestId: string;
  guestName: string;
  roomId: string;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  status: ReservationStatus;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: "Unpaid" | "Partial" | "Paid";
  signature?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  idType?: string;
  idNumber?: string;
  notes?: string;
  visitsCount: number;
  totalSpent: number;
}

export interface InvoiceItem {
  description: string;
  amount: number;
  qty: number;
}

export interface Invoice {
  id: string;
  reservationId: string;
  guestName: string;
  roomNumber: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  paidAmount: number;
  status: "Unpaid" | "Paid";
  date: string;
  paymentMethod?: string;
}

export interface HousekeepingTask {
  id: string;
  roomId: string;
  roomNumber: string;
  assignedTo: string;
  status: "Pending" | "In Progress" | "Cleaned";
  notes?: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  hotelId: string;
}

export interface IAAlert {
  id: string;
  type: "warning" | "opportunity" | "info";
  title: string;
  description: string;
  time: string;
}

export interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

// Utilisateur réel — vient de la table users en BDD, plus de nameMap fictif
export interface User {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Réceptionniste" | "Gouvernante";
  hotelId: string;
}

interface AppContextType {
  hotels: Hotel[];
  activeHotel: Hotel;
  setActiveHotel: (hotel: Hotel) => void;
  addHotel: (hotelData: { name: string; location?: string; currency?: string; stars?: number }) => Promise<void>;
  rooms: Room[];
  reservations: Reservation[];
  customers: Customer[];
  invoices: Invoice[];
  housekeepingTasks: HousekeepingTask[];
  auditLogs: AuditLog[];
  iaAlerts: IAAlert[];
  chatMessages: Message[];
  currentUser: User | null;
  isLoading: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    roleName: "Admin" | "Réceptionniste" | "Gouvernante";
  }) => Promise<boolean>;
  logout: () => void;
  updateRoomStatus: (roomId: string, status: RoomStatus) => Promise<void>;
  addRoom: (input: { typeId: string; number: string; floor: number; basePrice: number }) => Promise<void>;
  addReservation: (res: {
    hotelId: string;
    guestId: string;
    roomId: string;
    guestName: string;
    checkInDate: string;
    checkOutDate: string;
  }) => Promise<void>;
  checkInGuest: (resId: string, idType: string, idNumber: string, signature: string) => Promise<void>;
  checkOutGuest: (resId: string, paymentMethod: string, amount: number) => Promise<void>;
  addHousekeepingTask: (task: { roomId: string; assignedTo: string; notes?: string }) => Promise<void>;
  updateHousekeepingTask: (id: string, status: HousekeepingTask["status"]) => Promise<void>;
  addChatMessage: (text: string) => void;
  applyDynamicPricing: (roomId: string, newPrice: number) => Promise<void>;
  addAuditLog: (action: string, details: string) => void;
  triggerAIRecommendation: () => void;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// ============================================================
// Mappers : convertissent les lignes Prisma (snake_case BDD)
// vers les types utilisés par l'interface (camelCase)
// ============================================================
function mapRoom(r: any): Room {
  return {
    id: r.id,
    number: r.number,
    type: r.room_types?.name ?? "Standard",
    floor: r.floor,
    status: r.status,
    basePrice: Number(r.base_price),
    currentPrice: Number(r.current_price),
    housekeeper: r.housekeeper ?? undefined,
  };
}

function mapReservation(r: any): Reservation {
  return {
    id: r.id,
    hotelId: r.hotel_id,
    guestId: r.guest_id,
    guestName: r.guest_name,
    roomId: r.room_id,
    roomNumber: r.rooms?.number ?? "",
    checkInDate: new Date(r.check_in_date).toISOString().split("T")[0],
    checkOutDate: new Date(r.check_out_date).toISOString().split("T")[0],
    status: r.status,
    totalAmount: Number(r.total_amount),
    paidAmount: Number(r.paid_amount),
    paymentStatus: r.payment_status,
    signature: r.signature_url ?? undefined,
  };
}

function mapHousekeepingTask(t: any): HousekeepingTask {
  return {
    id: t.id,
    roomId: t.room_id,
    roomNumber: t.rooms?.number ?? "",
    assignedTo: t.assigned_to,
    status: t.status,
    notes: t.notes ?? undefined,
    updatedAt: t.updated_at,
  };
}

function mapCustomer(c: any): Customer {
  return {
    id: c.id,
    name: c.name,
    email: c.email ?? "",
    phone: c.phone ?? "",
    country: c.country ?? "",
    idType: c.id_type ?? undefined,
    idNumber: c.id_number ?? undefined,
    notes: c.notes ?? undefined,
    visitsCount: c.visits_count,
    totalSpent: Number(c.total_spent),
  };
}

// ============================================================
// Provider
// ============================================================
export function AppProvider({ children }: { children: React.ReactNode }) {
  // Valeur de secours en attendant le premier chargement depuis la BDD
  const fallbackHotel: Hotel = {
    id: "00000000-0000-0000-0000-000000000001",
    name: "Chargement...",
    location: "",
    currency: "FCFA",
    stars: 3,
  };

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [activeHotel, setActiveHotelState] = useState<Hotel>(fallbackHotel);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [rooms, setRooms] = useState<Room[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [housekeepingTasks, setHousekeepingTasks] = useState<HousekeepingTask[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [iaAlerts, setIaAlerts] = useState<IAAlert[]>([]);
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      id: "m1",
      sender: "ai",
      text: "Bonjour, je suis votre Concierge IA HotelX. Que souhaitez-vous faire ?",
      timestamp: "08:00",
    },
  ]);

  // ----------------------------------------------------------
  // Chargement initial + rechargement après chaque action
  // ----------------------------------------------------------
  const refreshData = async () => {
    setIsLoading(true);
    try {
      const hotelsData = await getHotelsAction();
      setHotels(hotelsData);

      // Si l'hôtel actif est encore le placeholder, ou n'existe plus, on bascule sur le premier hôtel réel
      const stillExists = hotelsData.some((h: Hotel) => h.id === activeHotel.id);
      const currentHotelId = stillExists ? activeHotel.id : hotelsData[0]?.id;

      if (!stillExists && hotelsData[0]) {
        setActiveHotelState(hotelsData[0]);
      }

      if (currentHotelId) {
        const [roomsData, reservationsData, tasksData, customersData] = await Promise.all([
          getRoomsAction(currentHotelId),
          getReservationsAction(currentHotelId),
          getHousekeepingTasksAction(currentHotelId),
          getCustomersAction(currentHotelId),
        ]);
        setRooms(roomsData.map(mapRoom));
        setReservations(reservationsData.map(mapReservation));
        setHousekeepingTasks(tasksData.map(mapHousekeepingTask));
        setCustomers(customersData.map(mapCustomer));
      }
    } catch (err) {
      console.error("Erreur de chargement depuis la BDD :", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeHotel.id]);

  // Restaure la session SEULEMENT si un utilisateur réel a été sauvegardé
  useEffect(() => {
    const storedUser = localStorage.getItem("hotelx_user");
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("hotelx_user");
      }
    }
  }, []);

  const setActiveHotel = (hotel: Hotel) => {
    setActiveHotelState(hotel);
    addAuditLogState("Changement d'Hôtel", `Passage sur l'établissement ${hotel.name}`, "Système", hotel.id);
  };

  const addAuditLogState = (action: string, details: string, username?: string, hId?: string) => {
    const newLog: AuditLog = {
      id: `l_${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: username || currentUser?.name || "Système",
      action,
      details,
      hotelId: hId || activeHotel.id,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const addAuditLog = (action: string, details: string) => {
    addAuditLogState(action, details);
  };

  // ----------------------------------------------------------
  // HOTELS — branché sur Prisma (app/actions/hotels.ts)
  // ----------------------------------------------------------
  const addHotel = async (hotelData: { name: string; location?: string; currency?: string; stars?: number }) => {
    setIsLoading(true);
    try {
      const result = await createHotelAction(hotelData);
      if (result.success) {
        await refreshData(); // Recharge la liste des hôtels, le nouveau apparaîtra dans le menu
      }
    } catch (err) {
      console.error("Erreur lors de l'ajout de l'hôtel :", err);
      throw err; // On relance pour que le formulaire puisse afficher l'erreur
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------------------------------------
  // AUTHENTIFICATION RÉELLE — branchée sur la table users en BDD
  // ----------------------------------------------------------
  const login = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    try {
      const user = await loginUserAction({ email, password });
      setCurrentUser(user);
      localStorage.setItem("hotelx_user", JSON.stringify(user));
      return true;
    } catch (err: any) {
      setAuthError(err?.message || "Erreur de connexion.");
      return false;
    }
  };

  const register = async (input: {
    name: string;
    email: string;
    password: string;
    roleName: "Admin" | "Réceptionniste" | "Gouvernante";
  }): Promise<boolean> => {
    setAuthError(null);
    try {
      const user = await registerUserAction({
        hotelId: activeHotel.id,
        roleName: input.roleName,
        name: input.name,
        email: input.email,
        password: input.password,
      });
      setCurrentUser(user);
      localStorage.setItem("hotelx_user", JSON.stringify(user));
      return true;
    } catch (err: any) {
      setAuthError(err?.message || "Erreur lors de la création du compte.");
      return false;
    }
  };

  const logout = () => {
    if (currentUser) {
      addAuditLogState("Déconnexion", `Déconnexion de l'utilisateur ${currentUser.name}`, currentUser.name);
    }
    setCurrentUser(null);
    localStorage.removeItem("hotelx_user");
  };

  // ----------------------------------------------------------
  // ROOMS
  // ----------------------------------------------------------
  const updateRoomStatus = async (roomId: string, status: RoomStatus) => {
    await updateRoomStatusAction(roomId, status);
    await refreshData();
  };

  const applyDynamicPricing = async (roomId: string, newPrice: number) => {
    await applyDynamicPricingAction(roomId, newPrice);
    await refreshData();
  };

  const addRoom = async (input: { typeId: string; number: string; floor: number; basePrice: number }) => {
    await createRoomAction({
      hotelId: activeHotel.id,
      typeId: input.typeId,
      number: input.number,
      floor: input.floor,
      basePrice: input.basePrice,
    });
    await refreshData();
  };

  // ----------------------------------------------------------
  // RESERVATIONS
  // ----------------------------------------------------------
  const addReservation = async (res: {
    hotelId: string;
    guestId: string;
    roomId: string;
    guestName: string;
    checkInDate: string;
    checkOutDate: string;
  }) => {
    const customer = await findOrCreateCustomerAction({
      hotelId: res.hotelId,
      name: res.guestName,
    });

    await createReservationAction({
      hotelId: res.hotelId,
      guestId: customer.id,
      roomId: res.roomId,
      guestName: res.guestName,
      checkInDate: res.checkInDate,
      checkOutDate: res.checkOutDate,
    });

    await refreshData();
  };

  const checkInGuest = async (resId: string, idType: string, idNumber: string, signature: string) => {
    await checkInGuestAction({
      reservationId: resId,
      idType,
      idNumber,
      signatureUrl: signature,
    });
    await refreshData();
    addAuditLog("Check-In Express", `Enregistrement effectué pour la réservation ${resId}`);
  };

  const checkOutGuest = async (resId: string, paymentMethod: string, amount: number) => {
    await checkOutGuestAction({
      reservationId: resId,
      paymentMethod: paymentMethod as any,
      amount,
    });
    await refreshData();
    addAuditLog("Check-Out", `Départ enregistré pour la réservation ${resId}, réglé par ${paymentMethod}`);
  };

  // ----------------------------------------------------------
  // HOUSEKEEPING
  // ----------------------------------------------------------
  const addHousekeepingTask = async (task: { roomId: string; assignedTo: string; notes?: string }) => {
    await addHousekeepingTaskAction({
      hotelId: activeHotel.id,
      roomId: task.roomId,
      assignedTo: task.assignedTo,
      notes: task.notes,
    });
    await refreshData();
  };

  const updateHousekeepingTask = async (id: string, status: HousekeepingTask["status"]) => {
    await updateHousekeepingTaskAction(id, status);
    await refreshData();
  };

  // ----------------------------------------------------------
  // IA Concierge (reste en local pour l'instant)
  // ----------------------------------------------------------
  const addChatMessage = (text: string) => {
    const userMsg: Message = {
      id: `m_${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      let aiText =
        "Je ne suis pas sûr de comprendre votre demande. Souhaitez-vous gérer une réservation, optimiser les prix, ou rédiger un message de bienvenue pour un client ?";

      const lowerText = text.toLowerCase();
      if (lowerText.includes("whatsapp") || lowerText.includes("message")) {
        aiText =
          "Voici un modèle de message WhatsApp automatique :\n\n*Bonjour [Nom du Client]*, votre chambre [Numéro] est prête ! Cliquez ici pour votre Check-In Express : [Lien].";
      } else if (lowerText.includes("prix") || lowerText.includes("tarif") || lowerText.includes("revenue")) {
        aiText = "Le taux d'occupation grimpe à 85% le weekend. Je vous suggère d'activer la tarification dynamique.";
      } else if (lowerText.includes("chambre") || lowerText.includes("statut")) {
        aiText = "Voici le statut actuel des chambres depuis la base de données.";
      }

      const aiMsg: Message = {
        id: `m_${Date.now() + 1}`,
        sender: "ai",
        text: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setChatMessages((prev) => [...prev, aiMsg]);
    }, 1000);
  };

  const triggerAIRecommendation = () => {
    const newAlert: IAAlert = {
      id: `a_${Date.now()}`,
      type: "opportunity",
      title: "Optimisation de Revenu de Nuit",
      description: "Augmentation recommandée de 10% sur les tarifs Standards restants.",
      time: "Maintenant",
    };
    setIaAlerts((prev) => [newAlert, ...prev]);
    addAuditLog("Recommandation IA", "Nouvelle suggestion tarifaire générée par l'IA de Revenue Management");
  };

  return (
    <AppContext.Provider
      value={{
        hotels,
        activeHotel,
        setActiveHotel,
        addHotel,
        rooms,
        reservations,
        customers,
        invoices,
        housekeepingTasks,
        auditLogs,
        iaAlerts,
        chatMessages,
        currentUser,
        isLoading,
        authError,
        login,
        register,
        logout,
        updateRoomStatus,
        addRoom,
        addReservation,
        checkInGuest,
        checkOutGuest,
        addHousekeepingTask,
        updateHousekeepingTask,
        addChatMessage,
        applyDynamicPricing,
        addAuditLog,
        triggerAIRecommendation,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
