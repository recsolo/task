import { Router, type IRouter } from "express";
import { db, tasksTable, userScheduleTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateTaskBody,
  UpdateTaskBody,
  AnalyzeTaskBody,
  GetTaskParams,
  UpdateTaskParams,
  DeleteTaskParams,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

function taskToResponse(task: typeof tasksTable.$inferSelect) {
  return {
    ...task,
    steps: JSON.parse(task.steps || "[]"),
    tips: JSON.parse(task.tips || "[]"),
    scheduledAt: task.scheduledAt ? task.scheduledAt.toISOString() : null,
    reminderAt: task.reminderAt ? task.reminderAt.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

router.post("/analyze", async (req, res) => {
  const parsed = AnalyzeTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { rawInput } = parsed.data;

  const [schedule] = await db.select().from(userScheduleTable).limit(1);
  const scheduleContext = schedule?.scheduleText
    ? `\nUser's schedule/availability:\n${schedule.scheduleText}${schedule.workDays ? `\nWork days: ${schedule.workDays}` : ""}${schedule.workStartTime ? `, ${schedule.workStartTime} - ${schedule.workEndTime}` : ""}${schedule.wakeTime ? `\nWake time: ${schedule.wakeTime}` : ""}${schedule.sleepTime ? `, Sleep time: ${schedule.sleepTime}` : ""}${schedule.freeTimeNotes ? `\nFree time: ${schedule.freeTimeNotes}` : ""}`
    : "";

  const now = new Date();
  const todayStr = now.toISOString();

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        {
          role: "system",
          content: `You are a smart task organizer and scheduling assistant. When a user gives you a task description, you analyze it and return a structured JSON object with helpful details.
${scheduleContext}
Current date/time: ${todayStr}

Return ONLY valid JSON with these fields:
- title: string (clear, concise task title, max 60 chars)
- description: string (clear explanation of what needs to be done)
- category: string (e.g. "Home Repair", "Vehicle Maintenance", "Shopping", "Health", "Work", "Personal", "Finance", etc.)
- priority: "low" | "medium" | "high" | "urgent"
- estimatedDurationMinutes: number | null (realistic estimate)
- estimatedCost: string | null (e.g. "$50-$200", "Free", "$0-$30")
- bestTimeToDoIt: string | null (e.g. "Weekend morning", "Weekday evening")
- scheduledAt: string | null (ISO 8601 datetime string for the specific scheduled time slot - pick a real date/time that fits the user's schedule and the task's urgency. If the user has a schedule, use it to find a free slot. If no schedule, suggest a reasonable time in the near future.)
- steps: string[] (3-8 actionable steps to complete the task)
- tips: string[] (2-4 helpful tips, warnings, or recommendations)

For scheduledAt, be specific: pick an actual upcoming date and time (e.g. if today is Monday and the task is a weekend project, schedule it for the coming Saturday morning at 9am). Format as ISO 8601 (e.g. "2026-03-15T09:00:00.000Z").

Be specific and helpful. For vehicle tasks, include parts costs. For home repairs, mention if a professional is recommended.`,
        },
        {
          role: "user",
          content: `Analyze this task: "${rawInput}"`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }

    const analysis = JSON.parse(jsonMatch[0]);
    res.json(analysis);
  } catch (err) {
    console.error("AI analysis error:", err);
    res.status(500).json({ error: "AI analysis failed" });
  }
});

router.get("/", async (_req, res) => {
  const tasks = await db.select().from(tasksTable).orderBy(tasksTable.createdAt);
  res.json(tasks.map(taskToResponse));
});

router.post("/", async (req, res) => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const data = parsed.data;
  const [task] = await db
    .insert(tasksTable)
    .values({
      rawInput: data.rawInput,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      estimatedDurationMinutes: data.estimatedDurationMinutes ?? null,
      estimatedCost: data.estimatedCost ?? null,
      bestTimeToDoIt: data.bestTimeToDoIt ?? null,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      reminderAt: data.reminderAt ? new Date(data.reminderAt) : null,
      goalId: data.goalId ?? null,
      steps: JSON.stringify(data.steps ?? []),
      tips: JSON.stringify(data.tips ?? []),
      completed: false,
    })
    .returning();

  res.status(201).json(taskToResponse(task));
});

router.get("/:id", async (req, res) => {
  const parsed = GetTaskParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, parsed.data.id));
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(taskToResponse(task));
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateTaskParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const bodyParsed = UpdateTaskBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  const data = bodyParsed.data;
  if (data.title !== undefined) updates.title = data.title;
  if (data.description !== undefined) updates.description = data.description;
  if (data.category !== undefined) updates.category = data.category;
  if (data.priority !== undefined) updates.priority = data.priority;
  if (data.estimatedDurationMinutes !== undefined) updates.estimatedDurationMinutes = data.estimatedDurationMinutes;
  if (data.estimatedCost !== undefined) updates.estimatedCost = data.estimatedCost;
  if (data.bestTimeToDoIt !== undefined) updates.bestTimeToDoIt = data.bestTimeToDoIt;
  if (data.scheduledAt !== undefined) updates.scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : null;
  if (data.reminderAt !== undefined) updates.reminderAt = data.reminderAt ? new Date(data.reminderAt) : null;
  if (data.goalId !== undefined) updates.goalId = data.goalId;
  if (data.steps !== undefined) updates.steps = JSON.stringify(data.steps);
  if (data.tips !== undefined) updates.tips = JSON.stringify(data.tips);
  if (data.completed !== undefined) updates.completed = data.completed;

  const [task] = await db
    .update(tasksTable)
    .set(updates)
    .where(eq(tasksTable.id, idParsed.data.id))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(taskToResponse(task));
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteTaskParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, parsed.data.id));
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  await db.delete(tasksTable).where(eq(tasksTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
