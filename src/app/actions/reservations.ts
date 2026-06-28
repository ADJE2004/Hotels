"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Équivalent de : addReservation(res)
export async function createReservation(input: {
  hotelId: string;
  guestId: string;
  roomId: string;
  guestName: string;
  checkInDate: string;
  checkOutDate: string;
  channel?: string;
}) {
  const room = await prisma.rooms.findUnique({ where: { id: input.roomId } });
  if (!room) throw new Error("Chambre introuvable");

  const d1 = new Date(input.checkInDate);
  const d2 = new Date(input.checkOutDate);
  const nights = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
  const total = Number(room.current_price) * nights;

  const reservation = await prisma.reservations.create({
    data: {
      hotel_id: input.hotelId,
      guest_id: input.guestId,
      room_id: input.roomId,
      guest_name: input.guestName,
      check_in_date: d1,
      check_out_date: d2,
      status: "Confirmed",
      total_amount: total,
      paid_amount: 0,
      payment_status: "Unpaid",
      channel: input.channel || "Direct",
    },
  });

  // Si arrivée aujourd'hui, marquer la chambre occupée
  const today = new Date().toISOString().split("T")[0];
  if (input.checkInDate === today) {
    await prisma.rooms.update({ where: { id: input.roomId }, data: { status: "Occupied" } });
  }

  await prisma.audit_logs.create({
    data: {
      hotel_id: input.hotelId,
      action: "Nouvelle Réservation",
      details: `Réservation ${reservation.id} créée pour ${input.guestName} (Chambre ${room.number}, ${nights} nuits)`,
      entity: "reservation",
      entity_id: reservation.id,
    },
  });

  revalidatePath("/dashboard/reservations");

  return {
    ...reservation,
    total_amount: Number(reservation.total_amount),
    paid_amount: Number(reservation.paid_amount),
  };
}

// Équivalent de : checkInGuest(resId, idType, idNumber, signature)
export async function checkInGuest(input: {
  reservationId: string;
  idType: string;
  idNumber: string;
  signatureUrl: string;
}) {
  const reservation = await prisma.reservations.update({
    where: { id: input.reservationId },
    data: { status: "CheckedIn", signature_url: input.signatureUrl },
  });

  await prisma.customers.update({
    where: { id: reservation.guest_id },
    data: {
      id_type: input.idType,
      id_number: input.idNumber,
      visits_count: { increment: 1 },
    },
  });

  await prisma.rooms.update({
    where: { id: reservation.room_id },
    data: { status: "Occupied" },
  });

  await prisma.audit_logs.create({
    data: {
      hotel_id: reservation.hotel_id,
      action: "Check-In Express",
      details: `Enregistrement effectué pour la réservation ${reservation.id} avec signature électronique`,
      entity: "reservation",
      entity_id: reservation.id,
    },
  });

  revalidatePath("/dashboard/reservations");
  return reservation;
}

// Équivalent de : checkOutGuest(resId, paymentMethod, amount)
export async function checkOutGuest(input: {
  reservationId: string;
  paymentMethod: "Cash" | "Orange Money" | "MTN MoMo" | "Moov Money" | "Stripe" | "Virement" | "Carte bancaire";
  amount: number;
}) {
  const reservation = await prisma.reservations.update({
    where: { id: input.reservationId },
    data: {
      status: "CheckedOut",
      paid_amount: { increment: input.amount },
      payment_status: "Paid",
    },
  });

  const room = await prisma.rooms.update({
    where: { id: reservation.room_id },
    data: { status: "Dirty" },
  });

  // Génération facture
  const subtotal = Math.round(Number(reservation.total_amount) / 1.18);
  const tax = Number(reservation.total_amount) - subtotal;

  const invoice = await prisma.invoices.create({
    data: {
      reservation_id: reservation.id,
      guest_name: reservation.guest_name,
      room_number: room.number,
      subtotal,
      tax,
      total: reservation.total_amount,
      paid_amount: reservation.total_amount,
      status: "Paid",
      payment_method: input.paymentMethod,
    },
  });

  await prisma.invoice_items.create({
    data: {
      invoice_id: invoice.id,
      description: `Séjour en chambre ${room.number}`,
      amount: reservation.total_amount,
      qty: 1,
    },
  });

  await prisma.payments.create({
    data: {
      invoice_id: invoice.id,
      method: input.paymentMethod,
      amount: input.amount,
      status: "Paid",
      paid_at: new Date(),
    },
  });

  // Tâche housekeeping automatique
  await prisma.housekeeping_tasks.create({
    data: {
      hotel_id: reservation.hotel_id,
      room_id: room.id,
      assigned_to: "Gouvernante",
      status: "Pending",
      notes: "Nettoyage complet suite à Check-Out",
    },
  });

  await prisma.audit_logs.create({
    data: {
      hotel_id: reservation.hotel_id,
      action: "Check-Out",
      details: `Départ enregistré pour la réservation ${reservation.id}. Facture ${invoice.id} réglée par ${input.paymentMethod}`,
      entity: "reservation",
      entity_id: reservation.id,
    },
  });

  revalidatePath("/dashboard/reservations");
  revalidatePath("/dashboard/housekeeping");
  return { reservation, invoice };
}

// Récupère toutes les réservations (remplace useState reservations)
export async function getReservations(hotelId: string) {
  const reservations = await prisma.reservations.findMany({
    where: { hotel_id: hotelId },
    include: {
      customers: true,
      rooms: true,
    },
    orderBy: {
      check_in_date: "desc",
    },
  });

  return reservations.map((reservation) => ({
    ...reservation,
    total_amount: Number(reservation.total_amount),
    paid_amount: Number(reservation.paid_amount),
    rooms: reservation.rooms
      ? {
          ...reservation.rooms,
          base_price: Number(reservation.rooms.base_price),
          current_price: Number(reservation.rooms.current_price),
        }
      : null,
  }));
}

// Trouve un client existant par nom+hôtel, ou le crée s'il n'existe pas
export async function findOrCreateCustomer(input: {
  hotelId: string;
  name: string;
  email?: string;
  phone?: string;
  country?: string;
}) {
  const existing = await prisma.customers.findFirst({
    where: {
      hotel_id: input.hotelId,
      name: { equals: input.name, mode: "insensitive" },
    },
  });

  if (existing) {
    return {
      ...existing,
      total_spent: Number(existing.total_spent),
    };
  }

  const customer = await prisma.customers.create({
    data: {
      hotel_id: input.hotelId,
      name: input.name,
      email: input.email,
      phone: input.phone,
      country: input.country,
      segment: "Nouveau",
      visits_count: 0,
      total_spent: 0,
    },
  });

  return {
    ...customer,
    total_spent: Number(customer.total_spent),
  };
}

// Récupère tous les clients d'un hôtel (remplace useState customers)
export async function getCustomers(hotelId: string) {
  const customers = await prisma.customers.findMany({
    where: { hotel_id: hotelId },
    orderBy: { created_at: "desc" },
  });

  return customers.map((c) => ({
    ...c,
    total_spent: Number(c.total_spent),
  }));
}