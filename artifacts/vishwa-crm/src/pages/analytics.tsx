import { motion } from "framer-motion";
import { useGetRevenueAnalytics, useGetConversionAnalytics, useGetPerformanceAnalytics } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";
import { TrendingUp, Target, BarChart3, Users } from "lucide-react";

const COLORS = ["hsl(24,100%,50%)", "hsl(215,80%,60%)", "hsl(270,70%,60%)", "hsl(140,60%,50%)", "hsl(350,80%,60%)"];

export default function Analytics() {
  const { data: revenue, isLoading: revLoading } = useGetRevenueAnalytics();
  const { data: conv, isLoading: convLoading } = useGetConversionAnalytics();
  const { data: perf } = useGetPerformanceAnalytics();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground text-sm mt-1">Revenue insights, conversion funnels, and team performance</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Total Revenue", value: revenue ? `₹${(revenue.totalRevenue / 10000000).toFixed(1)}Cr` : "—", icon: TrendingUp },
            { title: "Conversion Rate", value: conv ? `${conv.overallRate}%` : "—", icon: Target },
            { title: "Top Source", value: conv ? conv.bySource[0]?.source ?? "—" : "—", icon: BarChart3 },
            { title: "Top Performer", value: perf ? perf[0]?.name?.split(" ")[0] ?? "—" : "—", icon: Users },
          ].map(({ title, value, icon: Icon }) => (
            <Card key={title} className="border-border">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{title}</p>
                  <p className="text-2xl font-bold mt-1">{value}</p>
                </div>
                <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Revenue Charts */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Monthly Revenue vs Target</CardTitle>
            </CardHeader>
            <CardContent>
              {revLoading ? <Skeleton className="h-56 w-full" /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={revenue?.monthlyData ?? []}>
                    <defs>
                      <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(24,100%,50%)" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="hsl(24,100%,50%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }}
                      formatter={(v: number, n) => [`₹${(v/1000).toFixed(0)}k`, n === "revenue" ? "Revenue" : "Target"]} />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(24,100%,50%)" strokeWidth={2} fill="url(#revG)" />
                    <Line type="monotone" dataKey="target" stroke="hsl(215,80%,60%)" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Top Clients</CardTitle>
            </CardHeader>
            <CardContent>
              {revLoading ? <Skeleton className="h-56 w-full" /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={revenue?.topClients ?? []} dataKey="revenue" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={50}>
                      {revenue?.topClients?.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }}
                      formatter={(v: number) => [`₹${(v/100000).toFixed(1)}L`, "Revenue"]} />
                    <Legend iconSize={8} iconType="circle" formatter={(v) => <span className="text-xs text-muted-foreground">{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Conversion Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Lead Conversion Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {convLoading ? <Skeleton className="h-52 w-full" /> : (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={conv?.monthlyData ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }} />
                    <Line type="monotone" dataKey="leads" stroke="hsl(215,80%,60%)" strokeWidth={2} dot={{ r: 3 }} name="Total Leads" />
                    <Line type="monotone" dataKey="converted" stroke="hsl(24,100%,50%)" strokeWidth={2} dot={{ r: 3 }} name="Converted" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Conversion by Source</CardTitle>
            </CardHeader>
            <CardContent>
              {convLoading ? <Skeleton className="h-52 w-full" /> : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={conv?.bySource ?? []} barSize={24} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                    <YAxis dataKey="source" type="category" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={70} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }} formatter={(v: number) => [`${v}%`, "Conversion"]} />
                    <Bar dataKey="rate" fill="hsl(24,100%,50%)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Performance Table */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Team Performance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {["Employee", "Month", "Leads Handled", "Deals Closed", "Revenue", "Target %"].map(h => (
                      <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {perf?.slice(0, 10).map((row, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="py-2.5 px-3 font-medium">{row.name}</td>
                      <td className="py-2.5 px-3 text-muted-foreground">{row.month}</td>
                      <td className="py-2.5 px-3">{row.leadsHandled}</td>
                      <td className="py-2.5 px-3">{row.dealsClosed}</td>
                      <td className="py-2.5 px-3 font-medium">₹{(row.revenue / 1000).toFixed(0)}k</td>
                      <td className="py-2.5 px-3">
                        <span className={`font-semibold ${row.targetAchievement >= 80 ? "text-green-500" : row.targetAchievement >= 50 ? "text-yellow-500" : "text-red-500"}`}>
                          {row.targetAchievement}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
