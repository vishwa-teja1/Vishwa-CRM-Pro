import { Router, type IRouter } from "express";
import { db, employeesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { CreateEmployeeBody, UpdateEmployeeBody } from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

function mapEmployee(e: typeof employeesTable.$inferSelect) {
  return {
    id: String(e.id),
    name: e.name,
    email: e.email,
    role: e.role,
    department: e.department,
    avatar: e.avatar ?? null,
    phone: e.phone ?? null,
    salesTarget: Number(e.salesTarget),
    dealsClosed: e.dealsClosed,
    revenue: Number(e.revenue),
    targetAchievement: Number(e.targetAchievement),
    activeLeads: e.activeLeads,
    createdAt: e.createdAt.toISOString(),
  };
}

router.get("/employees", authMiddleware, async (_req, res): Promise<void> => {
  const employees = await db.select().from(employeesTable).orderBy(sql`${employeesTable.revenue} DESC`);
  res.json(employees.map(mapEmployee));
});

router.post("/employees", authMiddleware, async (req, res): Promise<void> => {
  const parsed = CreateEmployeeBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { salesTarget, ...rest } = parsed.data;
  const [emp] = await db.insert(employeesTable).values({ ...rest, salesTarget: String(salesTarget) }).returning();
  res.status(201).json(mapEmployee(emp));
});

router.get("/employees/leaderboard", authMiddleware, async (_req, res): Promise<void> => {
  const employees = await db.select().from(employeesTable).orderBy(sql`${employeesTable.revenue} DESC`).limit(10);
  res.json(employees.map((e, i) => ({
    rank: i + 1,
    employeeId: String(e.id),
    name: e.name,
    avatar: e.avatar ?? null,
    department: e.department,
    dealsClosed: e.dealsClosed,
    revenue: Number(e.revenue),
    targetAchievement: Number(e.targetAchievement),
  })));
});

router.get("/employees/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, id));
  if (!emp) { res.status(404).json({ error: "Employee not found" }); return; }
  res.json(mapEmployee(emp));
});

router.patch("/employees/:id", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const parsed = UpdateEmployeeBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { salesTarget, revenue, ...rest } = parsed.data;
  const updateData: Record<string, unknown> = { ...rest };
  if (salesTarget !== undefined) updateData.salesTarget = String(salesTarget);
  if (revenue !== undefined) updateData.revenue = String(revenue);
  if (parsed.data.dealsClosed !== undefined) {
    const salesT = salesTarget ?? (await db.select().from(employeesTable).where(eq(employeesTable.id, id)))[0]?.salesTarget;
    const rev = revenue ?? Number((await db.select().from(employeesTable).where(eq(employeesTable.id, id)))[0]?.revenue ?? 0);
    const target = Number(salesT ?? 1);
    updateData.targetAchievement = String(target > 0 ? Math.round((Number(rev) / target) * 100) : 0);
  }
  const [emp] = await db.update(employeesTable).set(updateData as any).where(eq(employeesTable.id, id)).returning();
  if (!emp) { res.status(404).json({ error: "Employee not found" }); return; }
  res.json(mapEmployee(emp));
});

export default router;
