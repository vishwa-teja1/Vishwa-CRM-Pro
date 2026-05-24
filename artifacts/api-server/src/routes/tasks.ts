import { Router, type IRouter } from "express";
import { db, tasksTable, usersTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { CreateTaskBody, UpdateTaskBody, GetTasksQueryParams } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

async function mapTask(t: typeof tasksTable.$inferSelect) {
  let assignedToName: string | null = null;
  if (t.assignedTo) {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, t.assignedTo));
    assignedToName = u?.name ?? null;
  }
  return {
    id: String(t.id),
    title: t.title,
    description: t.description ?? null,
    status: t.status,
    priority: t.priority,
    assignedTo: t.assignedTo ? String(t.assignedTo) : null,
    assignedToName,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    relatedLead: t.relatedLead ? String(t.relatedLead) : null,
    relatedClient: t.relatedClient ? String(t.relatedClient) : null,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  };
}

router.get("/tasks", authMiddleware, async (req, res): Promise<void> => {
  const qp = GetTasksQueryParams.safeParse(req.query);
  const { status, priority, assignedTo } = qp.success ? qp.data : { status: undefined, priority: undefined, assignedTo: undefined };

  let query = db.select().from(tasksTable).$dynamic();
  const conditions = [];
  if (status) conditions.push(eq(tasksTable.status, status as "todo" | "in_progress" | "review" | "done"));
  if (priority) conditions.push(eq(tasksTable.priority, priority as "low" | "medium" | "high" | "urgent"));
  if (assignedTo) conditions.push(eq(tasksTable.assignedTo, Number(assignedTo)));
  if (conditions.length > 0) query = query.where(and(...conditions));

  const tasks = await query.orderBy(sql`${tasksTable.createdAt} DESC`);
  const mapped = await Promise.all(tasks.map(mapTask));
  res.json(mapped);
});

router.post("/tasks", authMiddleware, async (req, res): Promise<void> => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { assignedTo, dueDate, relatedLead, relatedClient, ...rest } = parsed.data;
  const [task] = await db.insert(tasksTable).values({
    ...rest,
    assignedTo: assignedTo ? Number(assignedTo) : null,
    dueDate: dueDate ? new Date(dueDate) : null,
    relatedLead: relatedLead ? Number(relatedLead) : null,
    relatedClient: relatedClient ? Number(relatedClient) : null,
  }).returning();
  res.status(201).json(await mapTask(task));
});

router.patch("/tasks/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { assignedTo, dueDate, relatedLead, relatedClient, ...rest } = parsed.data;
  const updateData: Record<string, unknown> = { ...rest };
  if (assignedTo !== undefined) updateData.assignedTo = assignedTo ? Number(assignedTo) : null;
  if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
  if (relatedLead !== undefined) updateData.relatedLead = relatedLead ? Number(relatedLead) : null;
  if (relatedClient !== undefined) updateData.relatedClient = relatedClient ? Number(relatedClient) : null;
  const [task] = await db.update(tasksTable).set(updateData as any).where(eq(tasksTable.id, id)).returning();
  if (!task) { res.status(404).json({ error: "Task not found" }); return; }
  res.json(await mapTask(task));
});

router.delete("/tasks/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(tasksTable).where(eq(tasksTable.id, id));
  res.sendStatus(204);
});

export default router;
