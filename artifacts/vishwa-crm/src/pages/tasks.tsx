import { useState } from "react";
import { motion } from "framer-motion";
import { useGetTasks, useCreateTask, useUpdateTask, useDeleteTask, getGetTasksQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Edit2, Calendar, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Task = {
  id: string; title: string; description?: string | null;
  status: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo?: string | null; assignedToName?: string | null;
  dueDate?: string | null; relatedLead?: string | null; relatedClient?: string | null;
  createdAt: string; updatedAt: string;
};

const columns = [
  { key: "todo", label: "To Do", color: "text-blue-500 border-blue-500/20 bg-blue-500/10" },
  { key: "in_progress", label: "In Progress", color: "text-yellow-500 border-yellow-500/20 bg-yellow-500/10" },
  { key: "review", label: "Review", color: "text-purple-500 border-purple-500/20 bg-purple-500/10" },
  { key: "done", label: "Done", color: "text-green-500 border-green-500/20 bg-green-500/10" },
];

const priorityConfig = {
  low: { cls: "bg-gray-500/10 text-gray-500 border-gray-500/20", label: "Low" },
  medium: { cls: "bg-blue-500/10 text-blue-500 border-blue-500/20", label: "Medium" },
  high: { cls: "bg-orange-500/10 text-orange-500 border-orange-500/20", label: "High" },
  urgent: { cls: "bg-red-500/10 text-red-500 border-red-500/20", label: "Urgent" },
};

const schema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "review", "done"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  dueDate: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

function TaskForm({ task, onSuccess, onClose }: { task?: Task; onSuccess: () => void; onClose: () => void }) {
  const qc = useQueryClient();
  const create = useCreateTask();
  const update = useUpdateTask();
  const { register, handleSubmit, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: task ? {
      title: task.title,
      description: task.description ?? undefined,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : undefined,
    } : { status: "todo" as const, priority: "medium" as const },
  });

  const onSubmit: (data: FormData) => void = (data) => {
    const invalidate = () => { qc.invalidateQueries({ queryKey: getGetTasksQueryKey() }); onSuccess(); };
    if (task) { update.mutate({ id: task.id, data }, { onSuccess: invalidate }); }
    else { create.mutate({ data }, { onSuccess: invalidate }); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Title</Label>
        <Input {...register("title")} placeholder="Task title..." />
      </div>
      <div className="space-y-1.5">
        <Label>Description</Label>
        <Textarea {...register("description")} rows={2} placeholder="Details..." />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={watch("status")} onValueChange={v => setValue("status", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{columns.map(c => <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Select value={watch("priority")} onValueChange={v => setValue("priority", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(priorityConfig).map(([v, { label }]) => <SelectItem key={v} value={v}>{label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Due Date</Label>
        <Input {...register("dueDate")} type="date" />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" className="bg-primary text-white">Save Task</Button>
      </DialogFooter>
    </form>
  );
}

export default function Tasks() {
  const { data: tasks, isLoading } = useGetTasks();
  const deleteMutation = useDeleteTask();
  const updateMutation = useUpdateTask();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | undefined>();

  const handleDelete = (id: string) => {
    if (!confirm("Delete this task?")) return;
    deleteMutation.mutate({ id }, { onSuccess: () => qc.invalidateQueries({ queryKey: getGetTasksQueryKey() }) });
  };

  const moveTask = (task: Task, newStatus: Task["status"]) => {
    updateMutation.mutate({ id: task.id, data: { status: newStatus } }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetTasksQueryKey() }),
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
            <p className="text-muted-foreground text-sm mt-1">Kanban board — drag across columns</p>
          </div>
          <Button size="sm" className="bg-primary text-white gap-1" onClick={() => { setEditing(undefined); setOpen(true); }}>
            <Plus className="w-4 h-4" /> Add Task
          </Button>
        </div>

        <div className="grid grid-cols-4 gap-4 overflow-x-auto min-h-96">
          {columns.map(col => {
            const colTasks = tasks?.filter(t => t.status === col.key) ?? [];
            return (
              <div key={col.key} className="flex flex-col gap-3">
                <div className={`flex items-center justify-between px-3 py-2 rounded-md border ${col.color}`}>
                  <span className="text-xs font-semibold uppercase tracking-wide">{col.label}</span>
                  <span className="text-xs font-bold">{isLoading ? "—" : colTasks.length}</span>
                </div>

                <div className="space-y-2 flex-1">
                  {isLoading ? Array.from({ length: 2 }).map((_, i) => (
                    <Card key={i}><CardContent className="p-3"><Skeleton className="h-16" /></CardContent></Card>
                  )) : colTasks.map(task => (
                    <motion.div key={task.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
                      <Card className="border-border hover:border-primary/30 transition-colors group">
                        <CardContent className="p-3 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium leading-snug flex-1">{task.title}</p>
                            <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => { setEditing(task as Task); setOpen(true); }}>
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive" onClick={() => handleDelete(task.id)}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          {task.description && <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>}
                          <div className="flex items-center justify-between">
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium border ${priorityConfig[task.priority]?.cls}`}>
                              {priorityConfig[task.priority]?.label}
                            </span>
                            {task.dueDate && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Calendar className="w-3 h-3" />
                                {new Date(task.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                              </div>
                            )}
                          </div>
                          {col.key !== "done" && (
                            <Select onValueChange={v => moveTask(task as Task, v as Task["status"])}>
                              <SelectTrigger className="h-6 text-xs border-border">
                                <span className="text-muted-foreground">Move to...</span>
                              </SelectTrigger>
                              <SelectContent>
                                {columns.filter(c => c.key !== col.key).map(c => (
                                  <SelectItem key={c.key} value={c.key} className="text-xs">{c.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Task" : "Add Task"}</DialogTitle></DialogHeader>
          <TaskForm task={editing} onSuccess={() => setOpen(false)} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
