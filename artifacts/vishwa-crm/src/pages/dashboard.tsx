import { motion } from "framer-motion";
import { useGetDashboardSummary, useGetRecentActivity, useGetSalesTrend, useGetLeadPipeline } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { TrendingUp, TrendingDown, Users, Target, DollarSign, Activity, Briefcase, CheckCircle } from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }) };

function KpiCard({ title, value, icon: Icon, sub, positive }: { title: string; value: string | number; icon: any; sub?: string; positive?: boolean }) {
  return (
    <motion.div variants={fadeUp} initial="hidden" animate="visible">
      <Card className="border-border">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{title}</p>
              <p className="text-3xl font-bold mt-1 tracking-tight">{value}</p>
              {sub && (
                <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${positive === undefined ? "text-muted-foreground" : positive ? "text-green-500" : "text-red-500"}`}>
                  {positive !== undefined && (positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />)}
                  {sub}
                </div>
              )}
            </div>
            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
              <Icon className="w-5 h-5 text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

const statusColors: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  contacted: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  negotiation: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  won: "bg-green-500/10 text-green-600 border-green-500/20",
  lost: "bg-red-500/10 text-red-600 border-red-500/20",
};

const activityColors: Record<string, string> = {
  deal_won: "bg-green-500",
  deal_lost: "bg-red-500",
  lead_created: "bg-primary",
  client_added: "bg-blue-500",
  task_completed: "bg-purple-500",
};

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();
  const { data: activity } = useGetRecentActivity();
  const { data: salesTrend } = useGetSalesTrend();
  const { data: pipeline } = useGetLeadPipeline();

  const kpis = summary ? [
    { title: "Total Leads", value: summary.totalLeads, icon: Briefcase, sub: `+${summary.leadsThisMonth} this month`, positive: true },
    { title: "Active Clients", value: summary.activeClients, icon: Users, sub: "Paying clients", positive: undefined },
    { title: "Monthly Revenue", value: `₹${(summary.monthlyRevenue / 100000).toFixed(1)}L`, icon: DollarSign, sub: `+${summary.revenueGrowth}% vs last month`, positive: true },
    { title: "Conversion Rate", value: `${summary.conversionRate}%`, icon: Target, sub: `${summary.dealsWon} deals won`, positive: summary.conversionRate > 20 },
  ] : [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Your BDA team performance at a glance</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryLoading ? Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          )) : kpis.map(k => <KpiCard key={k.title} {...k} />)}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Sales Trend */}
          <Card className="lg:col-span-2 border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Sales Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {salesTrend ? (
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={salesTrend}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(24,100%,50%)" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="hsl(24,100%,50%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }} formatter={(v: number) => [`₹${(v/1000).toFixed(0)}k`, "Revenue"]} />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(24,100%,50%)" strokeWidth={2} fill="url(#revGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <Skeleton className="h-60 w-full" />}
            </CardContent>
          </Card>

          {/* Pipeline */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Pipeline Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {pipeline ? pipeline.map(stage => (
                <div key={stage.status} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border capitalize ${statusColors[stage.status] || "bg-muted text-muted-foreground"}`}>
                      {stage.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold">{stage.count}</span>
                    <span className="text-xs text-muted-foreground ml-2">₹{(stage.totalValue / 100000).toFixed(1)}L</span>
                  </div>
                </div>
              )) : <Skeleton className="h-40 w-full" />}
            </CardContent>
          </Card>
        </div>

        {/* Lead Distribution + Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Lead Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {pipeline ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={pipeline} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="status" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }} />
                    <Bar dataKey="count" fill="hsl(24,100%,50%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <Skeleton className="h-48 w-full" />}
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
                <Activity className="w-4 h-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activity ? activity.slice(0, 5).map(item => (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${activityColors[item.type] || "bg-muted-foreground"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-snug">{item.message}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{new Date(item.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                )) : Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
