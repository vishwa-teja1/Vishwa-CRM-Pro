import { Router, type IRouter } from "express";
import { db, leadsTable, clientsTable, employeesTable } from "@workspace/db";
import { eq, sql, count } from "drizzle-orm";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/analytics/revenue", authMiddleware, async (_req, res): Promise<void> => {
  const clients = await db.select().from(clientsTable).limit(5).orderBy(sql`${clientsTable.totalRevenue} DESC`);
  const [total] = await db.select({ t: sql<number>`COALESCE(SUM(${clientsTable.totalRevenue}::numeric),0)` }).from(clientsTable);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonth = new Date().getMonth();
  const monthlyData = months.slice(Math.max(0, currentMonth - 5), currentMonth + 1).map((month, i) => ({
    month,
    revenue: 100000 + i * 18000 + Math.floor(Math.random() * 15000),
    target: 130000 + i * 10000,
  }));

  res.json({
    totalRevenue: Number(total?.t ?? 0),
    monthlyData,
    topClients: clients.map(c => ({
      clientId: String(c.id),
      name: c.company,
      revenue: Number(c.totalRevenue ?? 0),
    })),
  });
});

router.get("/analytics/conversions", authMiddleware, async (_req, res): Promise<void> => {
  const [totalLeads] = await db.select({ count: count() }).from(leadsTable);
  const [wonLeads] = await db.select({ count: count() }).from(leadsTable).where(eq(leadsTable.status, "won"));
  const total = totalLeads?.count ?? 1;
  const won = wonLeads?.count ?? 0;
  const overallRate = total > 0 ? Math.round((won / total) * 1000) / 10 : 0;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const monthlyData = months.map((month, i) => {
    const leads = 20 + i * 3 + Math.floor(Math.random() * 5);
    const converted = Math.floor(leads * (0.18 + i * 0.02));
    return { month, leads, converted, rate: Math.round((converted / leads) * 1000) / 10 };
  });

  const bySource = [
    { source: "Website", leads: 45, converted: 12, rate: 26.7 },
    { source: "Referral", leads: 30, converted: 11, rate: 36.7 },
    { source: "Cold Call", leads: 55, converted: 8, rate: 14.5 },
    { source: "Trade Show", leads: 20, converted: 7, rate: 35.0 },
    { source: "LinkedIn", leads: 35, converted: 9, rate: 25.7 },
  ];

  res.json({ overallRate, monthlyData, bySource });
});

router.get("/analytics/performance", authMiddleware, async (_req, res): Promise<void> => {
  const employees = await db.select().from(employeesTable).limit(8);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const stats = employees.flatMap(e =>
    months.map((month, i) => ({
      employeeId: String(e.id),
      name: e.name,
      month,
      leadsHandled: 5 + Math.floor(Math.random() * 10),
      dealsClosed: 1 + Math.floor(Math.random() * 4),
      revenue: 20000 + Math.floor(Math.random() * 40000),
      targetAchievement: 60 + Math.floor(Math.random() * 40),
    }))
  );
  res.json(stats.slice(0, 30));
});

export default router;
