import { pgTable, text, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tasksTable = pgTable("tasks", {
  id: serial("id").primaryKey(),
  rawInput: text("raw_input").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  priority: text("priority").notNull().default("medium"),
  estimatedDurationMinutes: integer("estimated_duration_minutes"),
  estimatedCost: text("estimated_cost"),
  bestTimeToDoIt: text("best_time_to_do_it"),
  scheduledAt: timestamp("scheduled_at"),
  reminderAt: timestamp("reminder_at"),
  goalId: integer("goal_id"),
  steps: text("steps").notNull().default("[]"),
  tips: text("tips").notNull().default("[]"),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertTaskSchema = createInsertSchema(tasksTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasksTable.$inferSelect;
