import { db, usersTable, leadsTable, clientsTable, employeesTable, tasksTable, notificationsTable } from "@workspace/db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  const hash = await bcrypt.hash("admin123", 10);
  const [admin] = await db
    .insert(usersTable)
    .values({
      name: "Vishwa Admin",
      email: "admin@vishwa.com",
      passwordHash: hash,
      role: "admin",
      department: "Management",
    })
    .onConflictDoNothing()
    .returning();
  console.log("Admin user:", admin ? "created" : "already exists");

  await db
    .insert(leadsTable)
    .values([
      { name: "Rajesh Kumar", company: "Metaforge Industries", email: "rajesh@metaforge.com", phone: "+91 98765 43210", status: "negotiation", value: "850000", source: "Referral" },
      { name: "Priya Sharma", company: "TechFab Solutions", email: "priya@techfab.com", phone: "+91 87654 32109", status: "new", value: "320000", source: "Website" },
      { name: "Amit Verma", company: "Precision Works Ltd", email: "amit@precision.com", phone: "+91 76543 21098", status: "contacted", value: "1200000", source: "Trade Show" },
      { name: "Sunita Patel", company: "Apex Manufacturing", email: "sunita@apex.com", phone: "+91 65432 10987", status: "won", value: "650000", source: "Cold Call" },
      { name: "Vikram Nair", company: "Dynamic Castings", email: "vikram@dynamic.com", phone: "+91 54321 09876", status: "lost", value: "400000", source: "LinkedIn" },
      { name: "Neha Gupta", company: "Indo Alloys", email: "neha@indoalloys.com", phone: "+91 43210 98765", status: "new", value: "750000", source: "Website" },
      { name: "Karan Singh", company: "Bharat Engineering", email: "karan@bharat.com", phone: "+91 32109 87654", status: "contacted", value: "920000", source: "Referral" },
      { name: "Sneha Bose", company: "Eastern Foundry", email: "sneha@eastern.com", phone: "+91 21098 76543", status: "won", value: "1100000", source: "Trade Show" },
    ])
    .onConflictDoNothing();
  console.log("Leads seeded");

  await db
    .insert(clientsTable)
    .values([
      { name: "Ravi Menon", company: "Apex Steel Corp", email: "ravi@apexsteel.com", phone: "+91 91234 56789", status: "active", industry: "Steel Manufacturing", totalRevenue: "2800000", pendingPayment: "150000", projectStatus: "In Progress" },
      { name: "Ananya Roy", company: "Bharat Castings Pvt", email: "ananya@bharatcastings.com", phone: "+91 82345 67890", status: "active", industry: "Foundry", totalRevenue: "1650000", pendingPayment: "0", projectStatus: "Completed" },
      { name: "Deepak Iyer", company: "Southern Tools Ltd", email: "deepak@southerntools.com", phone: "+91 73456 78901", status: "inactive", industry: "Tool Manufacturing", totalRevenue: "980000", pendingPayment: "320000", projectStatus: "On Hold" },
      { name: "Meena Krishnan", company: "PrecisionTech Industries", email: "meena@precisiontech.com", phone: "+91 64567 89012", status: "active", industry: "Precision Engineering", totalRevenue: "3400000", pendingPayment: "0", projectStatus: "Active" },
      { name: "Suresh Pillai", company: "National Fabricators", email: "suresh@nationalfab.com", phone: "+91 55678 90123", status: "prospect", industry: "Metal Fabrication", totalRevenue: "0", pendingPayment: "0", projectStatus: "Prospecting" },
    ])
    .onConflictDoNothing();
  console.log("Clients seeded");

  await db
    .insert(employeesTable)
    .values([
      { name: "Arun Sharma", email: "arun@vishwa.com", role: "Senior BDA", department: "Sales", phone: "+91 91111 22222", salesTarget: "1500000", dealsClosed: 8, revenue: "1380000", targetAchievement: "92", activeLeads: 5 },
      { name: "Kavita Nair", email: "kavita@vishwa.com", role: "BDA", department: "Sales", phone: "+91 91222 33333", salesTarget: "1000000", dealsClosed: 6, revenue: "1120000", targetAchievement: "112", activeLeads: 7 },
      { name: "Mohit Bajaj", email: "mohit@vishwa.com", role: "BDA", department: "Sales East", phone: "+91 91333 44444", salesTarget: "1000000", dealsClosed: 4, revenue: "680000", targetAchievement: "68", activeLeads: 9 },
      { name: "Sonal Joshi", email: "sonal@vishwa.com", role: "Senior BDA", department: "Sales West", phone: "+91 91444 55555", salesTarget: "1500000", dealsClosed: 7, revenue: "1450000", targetAchievement: "97", activeLeads: 4 },
      { name: "Rahul Das", email: "rahul@vishwa.com", role: "Junior BDA", department: "Sales", phone: "+91 91555 66666", salesTarget: "750000", dealsClosed: 3, revenue: "520000", targetAchievement: "69", activeLeads: 11 },
      { name: "Preethi Menon", email: "preethi@vishwa.com", role: "BDA", department: "Sales South", phone: "+91 91666 77777", salesTarget: "1000000", dealsClosed: 5, revenue: "890000", targetAchievement: "89", activeLeads: 6 },
    ])
    .onConflictDoNothing();
  console.log("Employees seeded");

  await db
    .insert(tasksTable)
    .values([
      { title: "Follow up with Metaforge Industries", description: "Call Rajesh to discuss pricing and contract terms", status: "todo", priority: "high", dueDate: new Date("2026-05-30") },
      { title: "Send proposal to TechFab Solutions", description: "Prepare detailed proposal with ROI breakdown", status: "in_progress", priority: "high", dueDate: new Date("2026-05-27") },
      { title: "Schedule demo for Bharat Engineering", description: "Online product demonstration — book Zoom slot", status: "todo", priority: "medium", dueDate: new Date("2026-06-02") },
      { title: "Collect outstanding payment — Southern Tools", description: "₹3.2L overdue — escalate if no response", status: "in_progress", priority: "urgent", dueDate: new Date("2026-05-25") },
      { title: "Update Q2 pipeline report", description: "Compile lead statistics and conversion rates for Q2", status: "review", priority: "medium" },
      { title: "Onboard Apex Steel Corp account", description: "Complete KYC verification and account setup", status: "done", priority: "high" },
      { title: "Renew contract with PrecisionTech Industries", description: "Annual renewal due in 2 weeks", status: "todo", priority: "high", dueDate: new Date("2026-06-05") },
    ])
    .onConflictDoNothing();
  console.log("Tasks seeded");

  await db
    .insert(notificationsTable)
    .values([
      { type: "success", message: "Deal won with Apex Steel Corp — ₹8.5L", read: false, link: "/clients" },
      { type: "warning", message: "Payment overdue from Southern Tools Ltd — ₹3.2L", read: false, link: "/clients" },
      { type: "info", message: "New lead added: Neha Gupta from Indo Alloys", read: false, link: "/leads" },
      { type: "success", message: "Kavita Nair exceeded monthly target by 12%", read: true, link: "/employees" },
      { type: "info", message: "Q2 performance review scheduled for May 30", read: false },
      { type: "warning", message: "3 tasks due today — check your board", read: false, link: "/tasks" },
    ])
    .onConflictDoNothing();
  console.log("Notifications seeded");

  console.log("\nSeeding complete!");
  process.exit(0);
}

seed().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
