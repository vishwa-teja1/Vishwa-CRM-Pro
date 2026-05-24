import { Router, type IRouter } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

function mapNotif(n: typeof notificationsTable.$inferSelect) {
  return {
    id: String(n.id),
    type: n.type,
    message: n.message,
    read: n.read,
    link: n.link ?? null,
    createdAt: n.createdAt.toISOString(),
  };
}

router.get("/notifications", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const notifs = await db.select().from(notificationsTable)
    .orderBy(sql`${notificationsTable.createdAt} DESC`)
    .limit(20);
  res.json(notifs.map(mapNotif));
});

router.patch("/notifications/:id/read", authMiddleware, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [notif] = await db.update(notificationsTable).set({ read: true }).where(eq(notificationsTable.id, id)).returning();
  if (!notif) { res.status(404).json({ error: "Notification not found" }); return; }
  res.json(mapNotif(notif));
});

router.patch("/notifications/read-all", authMiddleware, async (_req, res): Promise<void> => {
  await db.update(notificationsTable).set({ read: true });
  res.json({ success: true });
});

export default router;
