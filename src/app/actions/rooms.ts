"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Équivalent de : updateRoomStatus(roomNumber, status)
export async function updateRoomStatus(roomId: string, status: "Clean" | "Dirty" | "Occupied" | "Maintenance") {
  const room = await prisma.rooms.update({
    where: { id: roomId },
    data: { status },
  });

  await prisma.audit_logs.create({
    data: {
      hotel_id: room.hotel_id,
      action: "Statut Chambre",
      details: `Mise à jour de la chambre ${room.number} au statut : ${status}`,
      entity: "room",
      entity_id: room.id,
    },
  });

  revalidatePath("/dashboard/rooms");
  return {
  ...room,
  base_price: Number(room.base_price),
  current_price: Number(room.current_price),
};
}

// Récupère toutes les chambres d'un hôtel (remplace le useState rooms)
export async function getRooms(hotelId: string) {
  const rooms = await prisma.rooms.findMany({
    where: { hotel_id: hotelId },
    include: { room_types: true },
    orderBy: { number: "asc" },
  });

  return rooms.map((r) => ({
    ...r,
    base_price: Number(r.base_price),
    current_price: Number(r.current_price),
    room_types: r.room_types
      ? {
          ...r.room_types,
          base_price: Number(r.room_types.base_price),
        }
      : null,
  }));
}

// Tarification dynamique — équivalent de applyDynamicPricing
export async function applyDynamicPricing(roomId: string, newPrice: number) {
  const room = await prisma.rooms.update({
    where: { id: roomId },
    data: { current_price: newPrice },
  });

  await prisma.audit_logs.create({
    data: {
      hotel_id: room.hotel_id,
      action: "Revenue Management",
      details: `Tarif dynamique appliqué sur la chambre ${room.number} : ${newPrice}`,
      entity: "room",
      entity_id: room.id,
    },
  });

  revalidatePath("/dashboard/rooms");
  return {
  ...room,
  base_price: Number(room.base_price),
  current_price: Number(room.current_price),
};
}
// Équivalent de : addRoom(...)
export async function createRoom(input: {
  hotelId: string;
  typeId: string;
  number: string;
  floor: number;
  basePrice: number;
}) {
  // Vérifie que le numéro n'existe pas déjà pour cet hôtel
  const existing = await prisma.rooms.findFirst({
    where: { hotel_id: input.hotelId, number: input.number },
  });
  if (existing) {
    throw new Error(`La chambre ${input.number} existe déjà.`);
  }

  const room = await prisma.rooms.create({
    data: {
      hotel_id: input.hotelId,
      type_id: input.typeId,
      number: input.number,
      floor: input.floor,
      status: "Clean",
      base_price: input.basePrice,
      current_price: input.basePrice,
    },
  });

  await prisma.audit_logs.create({
    data: {
      hotel_id: input.hotelId,
      action: "Nouvelle Chambre",
      details: `Chambre ${room.number} créée (étage ${room.floor})`,
      entity: "room",
      entity_id: room.id,
    },
  });

  revalidatePath("/dashboard/rooms");
  return {
  ...room,
  base_price: Number(room.base_price),
  current_price: Number(room.current_price),
};
}

// Récupère les types de chambres disponibles pour le formulaire
export async function getRoomTypes(hotelId: string) {
  const roomTypes = await prisma.room_types.findMany({
    where: { hotel_id: hotelId },
    orderBy: { base_price: "asc" },
  });

  return types.map((t) => ({
    id: t.id,
    hotel_id: t.hotel_id,
    name: t.name,
    capacity: t.capacity,
    base_price: Number(t.base_price),
  }));
}