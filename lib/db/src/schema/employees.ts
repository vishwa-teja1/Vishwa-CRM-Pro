import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const employeesTable = pgTable("employees", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("BDA"),
  department: text("department").notNull(),
  avatar: text("avatar"),
  phone: text("phone"),
  salesTarget: numeric("sales_target", { precision: 12, scale: 2 }).notNull().default("0"),
  dealsClosed: integer("deals_closed").notNull().default(0),
  revenue: numeric("revenue", { precision: 12, scale: 2 }).notNull().default("0"),
  targetAchievement: numeric("target_achievement", { precision: 5, scale: 2 }).notNull().default("0"),
  activeLeads: integer("active_leads").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEmployeeSchema = createInsertSchema(employeesTable).omit({ id: true, createdAt: true });
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employeesTable.$inferSelect;
