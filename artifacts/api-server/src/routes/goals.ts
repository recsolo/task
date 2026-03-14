import { Router, type IRouter } from "express";
import { db, goalsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateGoalBody,
  UpdateGoalBody,
  UpdateGoalParams,
  DeleteGoalParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function goalToResponse(goal: typeof goalsTable.$inferSelect) {
  return {
    ...goal,
    targetDate: goal.targetDate ? goal.targetDate.toISOString() : null,
    createdAt: goal.createdAt.toISOString(),
    updatedAt: goal.updatedAt.toISOString(),
  };
}

router.get("/", async (_req, res) => {
  const goals = await db.select().from(goalsTable).orderBy(goalsTable.createdAt);
  res.json(goals.map(goalToResponse));
});

router.post("/", async (req, res) => {
  const parsed = CreateGoalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const data = parsed.data;
  const [goal] = await db
    .insert(goalsTable)
    .values({
      title: data.title,
      description: data.description ?? null,
      reward: data.reward ?? null,
      targetDate: data.targetDate ? new Date(data.targetDate) : null,
      points: data.points ?? 100,
      completed: false,
    })
    .returning();

  res.status(201).json(goalToResponse(goal));
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateGoalParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const bodyParsed = UpdateGoalBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  const data = bodyParsed.data;
  if (data.title !== undefined) updates.title = data.title;
  if (data.description !== undefined) updates.description = data.description;
  if (data.reward !== undefined) updates.reward = data.reward;
  if (data.targetDate !== undefined) updates.targetDate = data.targetDate ? new Date(data.targetDate) : null;
  if (data.completed !== undefined) updates.completed = data.completed;
  if (data.points !== undefined) updates.points = data.points;

  const [goal] = await db
    .update(goalsTable)
    .set(updates)
    .where(eq(goalsTable.id, idParsed.data.id))
    .returning();

  if (!goal) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }

  res.json(goalToResponse(goal));
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteGoalParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [goal] = await db.select().from(goalsTable).where(eq(goalsTable.id, parsed.data.id));
  if (!goal) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }

  await db.delete(goalsTable).where(eq(goalsTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
