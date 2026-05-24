import { Router, type IRouter } from "express";
import { db, leadsTable, usersTable } from "@workspace/db";
import { eq, ilike, and, count, sql } from "drizzle-orm";
import { CreateLeadBody, UpdateLeadBody, GetLeadsQueryParams, GetLeadParams, UpdateLeadParams, DeleteLeadParams } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

function mapLead(lead: typeof leadsTable.$inferSelect, assignedToName?: string | null) {
  return {
    id: String(lead.id),
    name: lead.name,
    company: lead.company,
    email: lead.email,
    phone: lead.phone,
    status: lead.status,
    value: lead.value ? Number(lead.value) : null,
    source: lead.source ?? null,
    assignedTo: lead.assignedTo ? String(lead.assignedTo) : null,
    assignedToName: assignedToName ?? null,
    notes: lead.notes ?? null,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  };
}

router.get("/leads", authMiddleware, async (req, res): Promise<void> => {
  const qp = GetLeadsQueryParams.safeParse(req.query);
  const { status, search } = qp.success ? qp.data : { status: undefined, search: undefined };

  let query = db.select().from(leadsTable).$dynamic();
  const conditions = [];
  if (status) conditions.push(eq(leadsTable.status, status as "new" | "contacted" | "negotiation" | "won" | "lost"));
  if (search) conditions.push(ilike(leadsTable.name, `%${search}%`));
  if (conditions.length > 0) query = query.where(and(...conditions));

  const leads = await query.orderBy(sql`${leadsTable.createdAt} DESC`);

  const usersMap = new Map<number, string>();
  const userIds = [...new Set(leads.map(l => l.assignedTo).filter(Boolean) as number[])];
  if (userIds.length > 0) {
    const users = await db.select().from(usersTable);
    users.forEach(u => usersMap.set(u.id, u.name));
  }

  res.json(leads.map(l => mapLead(l, l.assignedTo ? usersMap.get(l.assignedTo) : null)));
});

router.post("/leads", authMiddleware, async (req, res): Promise<void> => {
  const parsed = CreateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { assignedTo, value, ...rest } = parsed.data;
  const [lead] = await db.insert(leadsTable).values({
    ...rest,
    value: value != null ? String(value) : null,
    assignedTo: assignedTo ? Number(assignedTo) : null,
  }).returning();
  res.status(201).json(mapLead(lead));
});

router.get("/leads/pipeline", authMiddleware, async (_req, res): Promise<void> => {
  const statuses = ["new", "contacted", "negotiation", "won", "lost"] as const;
  const pipeline = await Promise.all(statuses.map(async (status) => {
    const [row] = await db.select({
      count: count(),
      total: sql<number>`COALESCE(SUM(${leadsTable.value}::numeric), 0)`,
    }).from(leadsTable).where(eq(leadsTable.status, status));
    return { status, count: row?.count ?? 0, totalValue: Number(row?.total ?? 0) };
  }));
  res.json(pipeline);
});

router.get("/leads/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id));
  if (!lead) { res.status(404).json({ error: "Lead not found" }); return; }
  res.json(mapLead(lead));
});

router.patch("/leads/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const parsed = UpdateLeadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { assignedTo, value, ...rest } = parsed.data;
  const updateData: Record<string, unknown> = { ...rest };
  if (value !== undefined) updateData.value = value != null ? String(value) : null;
  if (assignedTo !== undefined) updateData.assignedTo = assignedTo ? Number(assignedTo) : null;
  const [lead] = await db.update(leadsTable).set(updateData as any).where(eq(leadsTable.id, id)).returning();
  if (!lead) { res.status(404).json({ error: "Lead not found" }); return; }
  res.json(mapLead(lead));
});

router.delete("/leads/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(leadsTable).where(eq(leadsTable.id, id));
  res.sendStatus(204);
});

export default router;
