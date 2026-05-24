import { useState } from "react";
import { motion } from "framer-motion";
import { useGetEmployees, useGetLeaderboard, useCreateEmployee, getGetEmployeesQueryKey, getGetLeaderboardQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trophy, TrendingUp, Target, Users, Medal } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.string().min(1),
  department: z.string().min(1),
  phone: z.string().optional(),
  salesTarget: z.number().min(1),
});
type FormData = z.infer<typeof schema>;

function EmployeeForm({ onSuccess, onClose }: { onSuccess: () => void; onClose: () => void }) {
  const qc = useQueryClient();
  const create = useCreateEmployee();
  const { register, handleSubmit } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: "BDA" },
  });

  const onSubmit = (data: FormData) => {
    create.mutate({ data }, {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getGetEmployeesQueryKey() }); onSuccess(); },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Name</Label><Input {...register("name")} placeholder="Full name" /></div>
        <div className="space-y-1.5"><Label>Email</Label><Input {...register("email")} type="email" /></div>
        <div className="space-y-1.5"><Label>Role</Label><Input {...register("role")} placeholder="BDA / Manager" /></div>
        <div className="space-y-1.5"><Label>Department</Label><Input {...register("department")} placeholder="Sales" /></div>
        <div className="space-y-1.5"><Label>Phone</Label><Input {...register("phone")} /></div>
        <div className="space-y-1.5"><Label>Sales Target (₹)</Label><Input {...register("salesTarget", { valueAsNumber: true })} type="number" placeholder="500000" /></div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" className="bg-primary text-white">Add Employee</Button>
      </DialogFooter>
    </form>
  );
}

const rankIcons = [
  <Trophy className="w-4 h-4 text-yellow-500" />,
  <Medal className="w-4 h-4 text-gray-400" />,
  <Medal className="w-4 h-4 text-amber-600" />,
];

export default function Employees() {
  const { data: employees, isLoading } = useGetEmployees();
  const { data: leaderboard } = useGetLeaderboard();
  const [open, setOpen] = useState(false);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Employee Performance</h1>
            <p className="text-muted-foreground text-sm mt-1">Sales targets, deals closed, and team rankings</p>
          </div>
          <Button size="sm" className="bg-primary text-white gap-1" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" /> Add Employee
          </Button>
        </div>

        {/* Team Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { title: "Team Size", value: employees?.length ?? "—", icon: Users },
            { title: "Total Deals", value: employees?.reduce((s, e) => s + e.dealsClosed, 0) ?? "—", icon: TrendingUp },
            { title: "Total Revenue", value: employees ? `₹${(employees.reduce((s, e) => s + e.revenue, 0) / 100000).toFixed(1)}L` : "—", icon: Target },
          ].map(({ title, value, icon: Icon }) => (
            <Card key={title} className="border-border">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{title}</p>
                  <p className="text-2xl font-bold mt-1">{value}</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Leaderboard */}
          <Card className="lg:col-span-2 border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-primary" />
                <CardTitle className="text-base font-semibold">Leaderboard</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {leaderboard?.map((entry, i) => (
                <motion.div key={entry.employeeId} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className={`flex items-center gap-3 p-2 rounded-md ${i === 0 ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/40"}`}>
                  <div className="w-6 flex items-center justify-center flex-shrink-0">
                    {rankIcons[i] ?? <span className="text-xs font-bold text-muted-foreground">{entry.rank}</span>}
                  </div>
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                      {entry.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{entry.name}</p>
                    <p className="text-xs text-muted-foreground">{entry.dealsClosed} deals · ₹{(entry.revenue / 100000).toFixed(1)}L</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-primary">{entry.targetAchievement}%</p>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>

          {/* Employee Cards */}
          <div className="lg:col-span-3 space-y-3">
            {isLoading ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}><CardContent className="p-4"><Skeleton className="h-16" /></CardContent></Card>
            )) : employees?.map((emp, i) => (
              <motion.div key={emp.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="border-border">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-10 w-10 flex-shrink-0">
                        <AvatarFallback className="bg-primary/10 text-primary font-bold">
                          {emp.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div>
                            <p className="font-semibold text-sm">{emp.name}</p>
                            <p className="text-xs text-muted-foreground">{emp.role} · {emp.department}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Target</p>
                            <p className="text-sm font-bold">{emp.targetAchievement}%</p>
                          </div>
                        </div>
                        <Progress value={Math.min(emp.targetAchievement ?? 0, 100)} className="h-1.5" />
                        <div className="flex justify-between mt-1.5 text-xs text-muted-foreground">
                          <span>{emp.dealsClosed} deals closed</span>
                          <span>₹{(emp.revenue / 100000).toFixed(1)}L revenue</span>
                          <span>Target: ₹{(emp.salesTarget / 100000).toFixed(1)}L</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Employee</DialogTitle></DialogHeader>
          <EmployeeForm onSuccess={() => setOpen(false)} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
