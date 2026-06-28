"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// ============================================================
// Inscription — crée un compte utilisateur réel en BDD
// ============================================================
export async function registerUser(input: {
  hotelId: string;
  roleName: "Admin" | "Réceptionniste" | "Gouvernante";
  name: string;
  email: string;
  password: string;
}) {
  // Vérifie que l'email n'est pas déjà utilisé
  const existing = await prisma.users.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new Error("Un compte existe déjà avec cet email.");
  }

  // Récupère l'id du rôle correspondant
  const role = await prisma.roles.findUnique({ where: { name: input.roleName } });
  if (!role) {
    throw new Error(`Rôle "${input.roleName}" introuvable en base.`);
  }

  // Hash du mot de passe — jamais stocké en clair
  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.users.create({
    data: {
      hotel_id: input.hotelId,
      role_id: role.id,
      name: input.name,
      email: input.email,
      password_hash: passwordHash,
      is_active: true,
    },
  });

  await prisma.audit_logs.create({
    data: {
      hotel_id: input.hotelId,
      action: "Création de compte",
      details: `Nouveau compte créé pour ${user.name} (${input.roleName})`,
      entity: "user",
      entity_id: user.id,
    },
  });

  // On ne renvoie jamais le password_hash au frontend
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    hotelId: user.hotel_id,
    role: input.roleName,
  };
}

// ============================================================
// Connexion — vérifie email + mot de passe contre la BDD
// ============================================================
export async function loginUser(input: { email: string; password: string }) {
  const user = await prisma.users.findUnique({
    where: { email: input.email },
    include: { roles: true },
  });

  if (!user) {
    throw new Error("Email ou mot de passe incorrect.");
  }

  if (!user.is_active) {
    throw new Error("Ce compte a été désactivé.");
  }

  const passwordMatches = await bcrypt.compare(input.password, user.password_hash);
  if (!passwordMatches) {
    throw new Error("Email ou mot de passe incorrect.");
  }

  await prisma.audit_logs.create({
    data: {
      hotel_id: user.hotel_id,
      user_id: user.id,
      user_name: user.name,
      action: "Connexion",
      details: `Authentification réussie en tant que ${user.roles.name}`,
      entity: "user",
      entity_id: user.id,
    },
  });

  // On ne renvoie jamais le password_hash au frontend
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    hotelId: user.hotel_id,
    role: user.roles.name as "Admin" | "Réceptionniste" | "Gouvernante",
  };
}

// ============================================================
// Liste des utilisateurs d'un hôtel (pour un futur écran admin)
// ============================================================
export async function getUsers(hotelId: string) {
  const users = await prisma.users.findMany({
    where: { hotel_id: hotelId },
    include: { roles: true },
    orderBy: { created_at: "desc" },
  });

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.roles.name,
    isActive: u.is_active,
    createdAt: u.created_at,
  }));
}