import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Define the 'users' table (persisted supervisors/trainers)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'agent_notes' table for supervisor reviews, notes and mitigation plans
export const agentNotes = pgTable('agent_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  agentUsuario: text('agent_usuario').notNull(),
  agentName: text('agent_name').notNull(),
  campaign: text('campaign').notNull(),
  segment: text('segment').notNull(),
  note: text('note').notNull(),
  actionPlan: text('action_plan'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define relations for 'users'
export const usersRelations = relations(users, ({ many }) => ({
  notes: many(agentNotes),
}));

// Define relations for 'agent_notes'
export const agentNotesRelations = relations(agentNotes, ({ one }) => ({
  author: one(users, {
    fields: [agentNotes.userId],
    references: [users.id],
  }),
}));
