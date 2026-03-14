import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userScheduleTable = pgTable("user_schedule", {
  id: serial("id").primaryKey(),
  scheduleText: text("schedule_text").notNull().default(""),
  wakeTime: text("wake_time"),
  sleepTime: text("sleep_time"),
  workDays: text("work_days"),
  workStartTime: text("work_start_time"),
  workEndTime: text("work_end_time"),
  freeTimeNotes: text("free_time_notes"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserScheduleSchema = createInsertSchema(userScheduleTable).omit({ id: true, updatedAt: true });
export type InsertUserSchedule = z.infer<typeof insertUserScheduleSchema>;
export type UserSchedule = typeof userScheduleTable.$inferSelect;
