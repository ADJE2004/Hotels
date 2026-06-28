"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Équivalent de : addHousekeepingTask(task)
export async function addHousekeepingTask(input: {
  hotelId: string;
  roomId: string;
  assignedTo: string;
  notes?: string;
}) {
  await prisma.housekeeping_tasks.create({
    data: {
      hotel_id: input.hotelId,
      room_id: input.roomId,
      assigned_to: input.assignedTo,
      status: "Pending",
      notes: input.notes,
    },
  });

  revalidatePath("/dashboard/housekeeping");
  
  // 💡 CORRECTION : On renvoie un objet simple au lieu de l'objet Prisma brut
  return { success: true };
}

/// Équivalent de : updateHousekeepingTask(id, status)
export async function updateHousekeepingTask(
  taskId: string,
  status: "Pending" | "In Progress" | "Cleaned"
) {
  
  // vers la clé attendue par Prisma (In_Progress)
  let prismaStatus: "Pending" | "In_Progress" | "Cleaned";
  
  if (status === "In Progress") {
    prismaStatus = "In_Progress";
  } else {
    prismaStatus = status as "Pending" | "Cleaned";
  }

  const task = await prisma.housekeeping_tasks.update({
    where: { id: taskId },
    data: { 
      status: prismaStatus, // 🎯 Utilise la clé avec l'underscore
      done_at: status === "Cleaned" ? new Date() : null 
    },
  });

  // Met à jour le statut de la chambre en conséquence
  if (status === "Cleaned") {
    await prisma.rooms.update({ where: { id: task.room_id }, data: { status: "Clean" } });
  } else if (status === "In Progress") {
    await prisma.rooms.update({ where: { id: task.room_id }, data: { status: "Maintenance" } });
  }

  await prisma.audit_logs.create({
    data: {
      hotel_id: task.hotel_id,
      action: "Entretien",
      details: `Tâche d'entretien mise à jour : ${status}`,
      entity: "housekeeping_task",
      entity_id: task.id,
    },
  });

  revalidatePath("/dashboard/housekeeping");
  revalidatePath("/dashboard/rooms");
  
  // Renvoie un objet simple pour éviter le crash des types complexes
  return { success: true };
}

export async function getHousekeepingTasks(hotelId: string) {
  const tasks = await prisma.housekeeping_tasks.findMany({
    where: { hotel_id: hotelId },
    include: { rooms: true },
    orderBy: { created_at: "desc" },
  });

  // 💡 CORRECTION SÉCURITÉ POUR LE GET : 
  // Si cette fonction est appelée directement par un composant client,
  // on convertit les dates et les Decimals des chambres pour éviter l'erreur.
  return tasks.map(task => ({
    ...task,
    created_at: task.created_at.toISOString(),
    updated_at: task.updated_at.toISOString(),
    done_at: task.done_at ? task.done_at.toISOString() : null,
    rooms: task.rooms ? {
      ...task.rooms,
      base_price: Number(task.rooms.base_price),
      current_price: task.rooms.current_price ? Number(task.rooms.current_price) : null,
      created_at: task.rooms.created_at.toISOString(),
      updated_at: task.rooms.updated_at.toISOString(),
    } : null
  }));
}