"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { exigerRole, PERSONNEL } from "./guard";

/** Messagerie interne : réservée au personnel de l'atelier. */
export async function getMessages(cursor?: string) {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return [];

  return db.chatMessage.findMany({
    take: 50,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: "desc" },
    include: {
      sender: { select: { id: true, nom: true, prenom: true, role: true } },
    },
  });
}

export async function sendMessage(content: string) {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return { error: acces.error };

  const trimmed = content.trim();
  if (!trimmed || trimmed.length > 1000) {
    return { error: "Message invalide (1-1000 caractères)" };
  }

  const message = await db.chatMessage.create({
    data: { senderId: acces.userId, content: trimmed },
    include: {
      sender: { select: { id: true, nom: true, prenom: true, role: true } },
    },
  });

  revalidatePath("/");
  return { data: message };
}
