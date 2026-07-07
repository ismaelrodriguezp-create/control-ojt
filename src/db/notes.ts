// src/db/notes.ts
import { db } from './index.ts';
import { agentNotes } from './schema.ts';
import { eq, and, desc } from 'drizzle-orm';

export async function getNotesForCampaign(campaign: string, segment: string) {
  try {
    const results = await db.select()
      .from(agentNotes)
      .where(
        and(
          eq(agentNotes.campaign, campaign),
          eq(agentNotes.segment, segment)
        )
      )
      .orderBy(desc(agentNotes.createdAt));
    return results;
  } catch (error) {
    console.error("Failed to query notes:", error);
    throw new Error("Failed to query notes.", { cause: error });
  }
}

export async function addAgentNote(
  userId: number,
  agentUsuario: string,
  agentName: string,
  campaign: string,
  segment: string,
  note: string,
  actionPlan: string | null
) {
  try {
    const result = await db.insert(agentNotes)
      .values({
        userId,
        agentUsuario,
        agentName,
        campaign,
        segment,
        note,
        actionPlan,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error("Failed to add note:", error);
    throw new Error("Failed to add note.", { cause: error });
  }
}

export async function deleteAgentNote(noteId: number, userId: number) {
  try {
    await db.delete(agentNotes)
      .where(
        and(
          eq(agentNotes.id, noteId),
          eq(agentNotes.userId, userId)
        )
      );
  } catch (error) {
    console.error("Failed to delete note:", error);
    throw new Error("Failed to delete note.", { cause: error });
  }
}
export async function getNotesForAgent(agentUsuario: string) {
  try {
    const results = await db.select()
      .from(agentNotes)
      .where(eq(agentNotes.agentUsuario, agentUsuario))
      .orderBy(desc(agentNotes.createdAt));
    return results;
  } catch (error) {
    console.error("Failed to query agent notes:", error);
    throw new Error("Failed to query agent notes.", { cause: error });
  }
}
