import { useState } from "react";
import { motion } from "framer-motion";
import { useGetLeads, useCreateLead, useUpdateLead, useDeleteLead, getGetLeadsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Search, Edit2, Trash2, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Lead = {
  id: string; name: string; company: string; email: string; phone: string;
  status: "new" | "contacted" | "negotiation" | "won" | "lost";
  value?: number | null; source?: string | null; assignedTo?: string | null; notes?: string | null;
  createdAt: string; updatedAt: string; assignedToName?: string | null;
};

const statusConfig = {
  new: { label: "New", cls: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  contacted: { label: "Contacted", cls: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
  negotiation: { label: "Negotiation", cls: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
  won: { label: "Won", cls: "bg-green-500/10 text-green-600 border-green-500/20" },
  lost: { label: "Lost", cls: "bg-red-500/10 text-red-600 border-red-500/20" },
};

const schema = z.object({
  name: z.string().min(1),
  company: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  status: z.enum(["new", "contacted", "negotiation", "won", "lost"]),
  value: z.number().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

function LeadForm({ lead, onSuccess, onClose }: { lead?: Lead; onSuccess: () => void; onClose: () => void }) {
  const qc = useQueryClient();
  const create = useCreateLead();
  const update = useUpdateLead();
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: lead ? {
      name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      status: lead.status,
      value: lead.value ?? undefined,
      source: lead.source ?? undefined,
      notes: lead.notes ?? undefined,
    } : { status: "new" as const },
  });

  const onSubmit: (data: FormData) => void = (data) => {
    const invalidate = () => { qc.invalidateQueries({ queryKey: getGetLeadsQueryKey() }); onSuccess(); };
    if (lead) {
      update.mutate({ id: lead.id, data }, { onSuccess: invalidate });
    } else {
      create.mutate({ data }, { onSuccess: invalidate });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Full Name</Label>
          <Input {...register("name")} placeholder="Rajesh Kumar" />
          {errors.name && <p className="text-xs text-destructive">Required</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Company</Label>
          <Input {...register("company")} placeholder="Metaforge Ltd" />
          {errors.company && <p className="text-xs text-destructive">Required</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input {...register("email")} type="email" placeholder="rajesh@company.com" />
          {errors.email && <p className="text-xs text-destructive">Invalid email</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Phone</Label>
          <Input {...register("phone")} placeholder="+91 98765 43210" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={watch("status")} onValueChange={v => setValue("status", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(statusConfig).map(([v, { label }]) => <SelectItem key={v} value={v}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Deal Value (₹)</Label>
          <Input {...register("value", { valueAsNumber: true })} type="number" placeholder="500000" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Source</Label>
        <Input {...register("source")} placeholder="Website / Referral / Cold Call" />
      </div>
      <div className="space-y-1.5">
        <Label>Notes</Label>
        <Textarea {...register("notes")} placeholder="Add context..." rows={2} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" className="bg-primary text-white" disabled={create.isPending || update.isPending}>
          {lead ? "Update Lead" : "Add Lead"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function Leads() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [view, setView] = useState<"table" | "kanban">("table");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | undefined>();
  const qc = useQueryClient();
  const deleteMutation = useDeleteLead();

  const params = { search: search || undefined, status: statusFilter !== "all" ? statusFilter : undefined };
  const { data: leads, isLoading } = useGetLeads(params, { query: { queryKey: getGetLeadsQueryKey(params) } });

  const handleDelete = (id: string) => {
    if (!confirm("Delete this lead?")) return;
    deleteMutation.mutate({ id }, { onSuccess: () => qc.invalidateQueries({ queryKey: getGetLeadsQueryKey() }) });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
            <p className="text-muted-foreground text-sm mt-1">{leads?.length ?? 0} total leads</p>
          </div>
          <div className="flex gap-2">
            <Button variant={view === "table" ? "default" : "outline"} size="sm" onClick={() => setView("table")} className={view === "table" ? "bg-primary text-white" : ""}>Table</Button>
            <Button variant={view === "kanban" ? "default" : "outline"} size="sm" onClick={() => setView("kanban")} className={view === "kanban" ? "bg-primary text-white" : ""}>Kanban</Button>
            <Button size="sm" className="bg-primary text-white gap-1" onClick={() => { setEditing(undefined); setOpen(true); }}>
              <Plus className="w-4 h-4" /> Add Lead
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 h-9" placeholder="Search leads..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {Object.entries(statusConfig).map(([v, { label }]) => <SelectItem key={v} value={v}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {view === "table" ? (
          <Card className="border-border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {["Name", "Company", "Email", "Status", "Value", "Source", "Actions"].map(h => (
                      <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      {Array.from({ length: 7 }).map((_, j) => <td key={j} className="py-3 px-4"><Skeleton className="h-4 w-full" /></td>)}
                    </tr>
                  )) : leads?.map(lead => (
                    <motion.tr key={lead.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-border hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 font-medium">{lead.name}</td>
                      <td className="py-3 px-4 text-muted-foreground">{lead.company}</td>
                      <td className="py-3 px-4 text-muted-foreground">{lead.email}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border capitalize ${statusConfig[lead.status]?.cls}`}>
                          {statusConfig[lead.status]?.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium">{lead.value ? `₹${(lead.value / 1000).toFixed(0)}k` : "—"}</td>
                      <td className="py-3 px-4 text-muted-foreground">{lead.source ?? "—"}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setEditing(lead as Lead); setOpen(true); }}>
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => handleDelete(lead.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-5 gap-4">
            {Object.entries(statusConfig).map(([status, { label, cls }]) => {
              const statusLeads = leads?.filter(l => l.status === status) ?? [];
              return (
                <div key={status} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${cls}`}>{label}</span>
                    <span className="text-xs text-muted-foreground">{statusLeads.length}</span>
                  </div>
                  <div className="space-y-2 min-h-24">
                    {statusLeads.map(lead => (
                      <Card key={lead.id} className="border-border p-3 cursor-pointer hover:border-primary/50 transition-colors">
                        <p className="font-medium text-sm truncate">{lead.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{lead.company}</p>
                        {lead.value && <p className="text-xs font-semibold text-primary mt-1">₹{(lead.value / 1000).toFixed(0)}k</p>}
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Lead" : "Add New Lead"}</DialogTitle>
          </DialogHeader>
          <LeadForm lead={editing} onSuccess={() => setOpen(false)} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
