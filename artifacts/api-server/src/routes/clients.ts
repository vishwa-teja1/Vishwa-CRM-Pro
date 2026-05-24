import { Router, type IRouter } from "express";
import { db, clientsTable, communicationsTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import { CreateClientBody, UpdateClientBody, GetClientsQueryParams, AddClientCommunicationBody } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

function mapClient(c: typeof clientsTable.$inferSelect) {
  return {
    id: String(c.id),
    name: c.name,
    company: c.company,
    email: c.email,
    phone: c.phone,
    status: c.status,
    industry: c.industry ?? null,
    projectStatus: c.projectStatus ?? null,
    totalRevenue: c.totalRevenue ? Number(c.totalRevenue) : null,
    pendingPayment: c.pendingPayment ? Number(c.pendingPayment) : null,
    address: c.address ?? null,
    notes: c.notes ?? null,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

router.get("/clients", authMiddleware, async (req, res): Promise<void> => {
  const qp = GetClientsQueryParams.safeParse(req.query);
  const { status, search } = qp.success ? qp.data : { status: undefined, search: undefined };
  let query = db.select().from(clientsTable).$dynamic();
  const conditions = [];
  if (status) conditions.push(eq(clientsTable.status, status as "active" | "inactive" | "prospect"));
  if (search) conditions.push(ilike(clientsTable.name, `%${search}%`));
  if (conditions.length > 0) query = query.where(and(...conditions));
  const clients = await query.orderBy(sql`${clientsTable.createdAt} DESC`);
  res.json(clients.map(mapClient));
});

router.post("/clients", authMiddleware, async (req, res): Promise<void> => {
  const parsed = CreateClientBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { totalRevenue, pendingPayment, ...rest } = parsed.data;
  const [client] = await db.insert(clientsTable).values({
    ...rest,
    totalRevenue: totalRevenue != null ? String(totalRevenue) : null,
    pendingPayment: pendingPayment != null ? String(pendingPayment) : null,
  }).returning();
  res.status(201).json(mapClient(client));
});

router.get("/clients/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [client] = await db.select().from(clientsTable).where(eq(clientsTable.id, id));
  if (!client) { res.status(404).json({ error: "Client not found" }); return; }
  res.json(mapClient(client));
});

router.patch("/clients/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const parsed = UpdateClientBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { totalRevenue, pendingPayment, ...rest } = parsed.data;
  const updateData: Record<string, unknown> = { ...rest };
  if (totalRevenue !== undefined) updateData.totalRevenue = totalRevenue != null ? String(totalRevenue) : null;
  if (pendingPayment !== undefined) updateData.pendingPayment = pendingPayment != null ? String(pendingPayment) : null;
  const [client] = await db.update(clientsTable).set(updateData as any).where(eq(clientsTable.id, id)).returning();
  if (!client) { res.status(404).json({ error: "Client not found" }); return; }
  res.json(mapClient(client));
});

router.delete("/clients/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(clientsTable).where(eq(clientsTable.id, id));
  res.sendStatus(204);
});

router.get("/clients/:id/communications", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const comms = await db.select().from(communicationsTable).where(eq(communicationsTable.clientId, id)).orderBy(sql`${communicationsTable.createdAt} DESC`);
  res.json(comms.map(c => ({
    id: String(c.id),
    clientId: String(c.clientId),
    type: c.type,
    subject: c.subject,
    body: c.body ?? null,
    createdAt: c.createdAt.toISOString(),
  })));
});

router.post("/clients/:id/communications", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const clientId = parseInt(raw, 10);
  const parsed = AddClientCommunicationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [comm] = await db.insert(communicationsTable).values({ clientId, ...parsed.data }).returning();
  res.status(201).json({
    id: String(comm.id),
    clientId: String(comm.clientId),
    type: comm.type,
    subject: comm.subject,
    body: comm.body ?? null,
    createdAt: comm.createdAt.toISOString(),
  });
});

export default router;
