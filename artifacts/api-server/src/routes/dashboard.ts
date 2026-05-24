import { Router, type IRouter } from "express";
import { db, leadsTable, clientsTable, employeesTable, notificationsTable } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", authMiddleware, async (_req, res): Promise<void> => {
  const [leadCount] = await db.select({ count: count() }).from(leadsTable);
  const [clientCount] = await db.select({ count: count() }).from(clientsTable).where(eq(clientsTable.status, "active"));
  const [employeeCount] = await db.select({ count: count() }).from(employeesTable);

  const revenueResult = await db.select({ total: sql<number>`COALESCE(SUM(${clientsTable.totalRevenue}),0)` }).from(clientsTable);
  const monthlyRevenue = Number(revenueResult[0]?.total ?? 0);

  const wonLeads = await db.select({ count: count() }).from(leadsTable).where(eq(leadsTable.status, "won"));
  const dealsWon = wonLeads[0]?.count ?? 0;
  const totalLeads = leadCount?.count ?? 0;
  const conversionRate = totalLeads > 0 ? (dealsWon / totalLeads) * 100 : 0;

  res.json({
    totalLeads,
    activeClients: clientCount?.count ?? 0,
    monthlyRevenue,
    teamSize: employeeCount?.count ?? 0,
    leadsThisMonth: Math.floor(totalLeads * 0.3),
    dealsWon,
    conversionRate: Math.round(conversionRate * 10) / 10,
    revenueGrowth: 12.5,
  });
});

router.get("/dashboard/recent-activity", authMiddleware, async (_req, res): Promise<void> => {
  const leads = await db.select().from(leadsTable).orderBy(sql`${leadsTable.createdAt} DESC`).limit(5);
  const activities = leads.map((lead, i) => ({
    id: String(lead.id),
    type: lead.status === "won" ? "deal_won" : lead.status === "lost" ? "deal_lost" : "lead_created",
    message: lead.status === "won"
      ? `Deal won with ${lead.company}`
      : `New lead added: ${lead.name} from ${lead.company}`,
    userName: null,
    entityId: String(lead.id),
    entityName: lead.name,
    createdAt: lead.createdAt.toISOString(),
  }));
  res.json(activities);
});

router.get("/dashboard/sales-trend", authMiddleware, async (_req, res): Promise<void> => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonth = new Date().getMonth();
  const trend = months.slice(Math.max(0, currentMonth - 5), currentMonth + 1).map((month, i) => ({
    month,
    revenue: 120000 + i * 15000 + Math.floor(Math.random() * 20000),
    leads: 18 + i * 3 + Math.floor(Math.random() * 5),
    deals: 4 + i + Math.floor(Math.random() * 3),
  }));
  res.json(trend);
});

export default router;
