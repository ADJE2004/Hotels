import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Remplace par ton instance de BDD

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { number, floor, status, type_id, hotel_id, base_price } = body;

    // 1. Validation simple
    if (!number || !type_id) {
      return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
    }

    // 2. Insertion dans la base de données
    const newRoom = await prisma.rooms.create({
      data: {
        number: number,
        floor: floor,
        status: status || 'AVAILABLE',
        type_id: type_id,       // L'UUID automatique de ton select !
        hotel_id: hotel_id,
        base_price: parseFloat(base_price), // Pour gérer le problème du Decimal
      },
    });

    return NextResponse.json(newRoom, { status: 201 });
  } catch (error) {
    console.error("Erreur création chambre:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}