import { Router, type IRouter } from "express";
import { db, userScheduleTable } from "@workspace/db";
import { UpdateScheduleBody } from "@workspace/api-zod";

const router: IRouter = Router();

function scheduleToResponse(s: typeof userScheduleTable.$inferSelect) {
  return {
    ...s,
    updatedAt: s.updatedAt.toISOString(),
  };
}

router.get("/", async (_req, res) => {
  const [schedule] = await db.select().from(userScheduleTable).limit(1);
  if (!schedule) {
    const [created] = await db
      .insert(userScheduleTable)
      .values({ scheduleText: "" })
      .returning();
    res.json(scheduleToResponse(created));
    return;
  }
  res.json(scheduleToResponse(schedule));
});

router.put("/", async (req, res) => {
  const parsed = UpdateScheduleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const data = parsed.data;
  const [existing] = await db.select().from(userScheduleTable).limit(1);

  const updates = {
    scheduleText: data.scheduleText,
    wakeTime: data.wakeTime ?? null,
    sleepTime: data.sleepTime ?? null,
    workDays: data.workDays ?? null,
    workStartTime: data.workStartTime ?? null,
    workEndTime: data.workEndTime ?? null,
    freeTimeNotes: data.freeTimeNotes ?? null,
    updatedAt: new Date(),
  };

  if (existing) {
    const { eq } = await import("drizzle-orm");
    const [schedule] = await db
      .update(userScheduleTable)
      .set(updates)
      .where(eq(userScheduleTable.id, existing.id))
      .returning();
    res.json(scheduleToResponse(schedule));
  } else {
    const [schedule] = await db
      .insert(userScheduleTable)
      .values(updates)
      .returning();
    res.json(scheduleToResponse(schedule));
  }
});

export default router;
