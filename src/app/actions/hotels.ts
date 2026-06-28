"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createHotelAction(input: {
  name: string;
  location?: string;
  currency?: string;
  stars?: number;
}) {
  // 1. Validation de sécurité de base
  if (!input.name || input.name.trim() === "") {
    throw new Error("Le nom de l'hôtel est obligatoire.");
  }

  try {
    // 2. Création dans la base de données via Prisma
    const newHotel = await prisma.hotels.create({
      data: {
        name: input.name,
        location: input.location || "Non spécifié",
        currency: input.currency || "FCFA",
        stars: input.stars ?? 3,
      },
    });

    // 3. On force Next.js à vider le cache de la liste des hôtels
    revalidatePath("/hotels");

    // 4. On renvoie un objet simple (plain object)
    return { success: true, hotelId: newHotel.id };
  } catch (error) {
    console.error("Erreur lors de la création de l'hôtel:", error);
    throw new Error("Impossible d'enregistrer l'hôtel en base de données.");
  }
} 
export async function getHotels() {
  const hotels = await prisma.hotels.findMany({
    orderBy: { created_at: "asc" },
  });

  return hotels.map((h) => ({
    id: h.id,
    name: h.name,
    location: h.location,
    currency: h.currency,
    stars: h.stars,
  }));
}