import { useState } from "react";
import { motion } from "framer-motion";
import { useGetClients, useCreateClient, useUpdateClient, useDeleteClient, useGetClientCommunications, useAddClientCommunication, getGetClientsQueryKey } from "@workspace/api-client-react";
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
import { Plus, Search, Edit2, Trash2, MessageSquare, DollarSign, Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Client = {
  id: string; name: string; company: string; email: string; phone: string;
  status: "active" | "inactive" | "prospect";
  industry?: string | null; projectStatus?: string | null;
  totalRevenue?: number | null; pendingPayment?: number | null;
  address?: string | null; notes?: string | null;
  createdAt: string; updatedAt: string;
};

const statusConfig = {
  active: { label: "Active", cls: "bg-green-500/10 text-green-600 border-green-500/20" },
  inactive: { label: "Inactive", cls: "bg-gray-500/10 text-gray-600 border-gray-500/20" },
  prospect: { label: "Prospect", cls: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
};

const schema = z.object({
  name: z.string().min(1),
  company: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  status: z.enum(["active", "inactive", "prospect"]),
  industry: z.string().optional(),
  projectStatus: z.string().optional(),
  totalRevenue: z.number().optional(),
  pendingPayment: z.number().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

function ClientForm({ client, onSuccess, onClose }: { client?: Client; onSuccess: () => void; onClose: () => void }) {
  const qc = useQueryClient();
  const create = useCreateClient();
  const update = useUpdateClient();
  const { register, handleSubmit, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: client ? {
      name: client.name,
      company: client.company,
      email: client.email,
      phone: client.phone,
      status: client.status,
      industry: client.industry ?? undefined,
      projectStatus: client.projectStatus ?? undefined,
      totalRevenue: client.totalRevenue ?? undefined,
      pendingPayment: client.pendingPayment ?? undefined,
      address: client.address ?? undefined,
      notes: client.notes ?? undefined,
    } : { status: "prospect" as const },
  });

  const onSubmit: (data: FormData) => void = (data) => {
    const invalidate = () => { qc.invalidateQueries({ queryKey: getGetClientsQueryKey() }); onSuccess(); };
    if (client) { update.mutate({ id: client.id, data }, { onSuccess: invalidate }); }
    else { create.mutate({ data }, { onSuccess: invalidate }); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Name</Label><Input {...register("name")} placeholder="Rajesh Kumar" /></div>
        <div className="space-y-1.5"><Label>Company</Label><Input {...register("company")} placeholder="ABC Industries" /></div>
        <div className="space-y-1.5"><Label>Email</Label><Input {...register("email")} type="email" /></div>
        <div className="space-y-1.5"><Label>Phone</Label><Input {...register("phone")} /></div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={watch("status")} onValueChange={v => setValue("status", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(statusConfig).map(([v, { label }]) => <SelectItem key={v} value={v}>{label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5"><Label>Industry</Label><Input {...register("industry")} placeholder="Manufacturing" /></div>
        <div className="space-y-1.5"><Label>Total Revenue (₹)</Label><Input {...register("totalRevenue", { valueAsNumber: true })} type="number" /></div>
        <div className="space-y-1.5"><Label>Pending Payment (₹)</Label><Input {...register("pendingPayment", { valueAsNumber: true })} type="number" /></div>
      </div>
      <div className="space-y-1.5"><Label>Project Status</Label><Input {...register("projectStatus")} placeholder="In Progress / Completed" /></div>
      <div className="space-y-1.5"><Label>Notes</Label><Textarea {...register("notes")} rows={2} /></div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" className="bg-primary text-white">Save Client</Button>
      </DialogFooter>
    </form>
  );
}

function CommunicationPanel({ clientId }: { clientId: string }) {
  const { data: comms } = useGetClientCommunications(clientId);
  const addComm = useAddClientCommunication();
  const qc = useQueryClient();
  const [type, setType] = useState<"email" | "call" | "meeting" | "note">("note");
  const [subject, setSubject] = useState("");

  const handleAdd = () => {
    if (!subject) return;
    addComm.mutate({ id: clientId, data: { type, subject } }, {
      onSuccess: () => { qc.invalidateQueries(); setSubject(""); },
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Select value={type} onValueChange={v => setType(v as any)}>
          <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            {["email", "call", "meeting", "note"].map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject..." className="h-8 text-sm" />
        <Button size="sm" className="h-8 bg-primary text-white" onClick={handleAdd} disabled={addComm.isPending}>Add</Button>
      </div>
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {comms?.map(c => (
          <div key={c.id} className="flex items-start gap-2 text-xs border border-border rounded p-2">
            <span className="bg-muted px-1.5 py-0.5 rounded font-medium capitalize">{c.type}</span>
            <span className="flex-1">{c.subject}</span>
            <span className="text-muted-foreground flex-shrink-0">{new Date(c.createdAt).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Clients() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Client | undefined>();
  const [commClient, setCommClient] = useState<Client | null>(null);
  const qc = useQueryClient();
  const deleteMutation = useDeleteClient();

  const params = { search: search || undefined, status: statusFilter !== "all" ? statusFilter : undefined };
  const { data: clients, isLoading } = useGetClients(params, { query: { queryKey: getGetClientsQueryKey(params) } });

  const handleDelete = (id: string) => {
    if (!confirm("Delete this client?")) return;
    deleteMutation.mutate({ id }, { onSuccess: () => qc.invalidateQueries({ queryKey: getGetClientsQueryKey() }) });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Clients</h1>
            <p className="text-muted-foreground text-sm mt-1">{clients?.length ?? 0} total clients</p>
          </div>
          <Button size="sm" className="bg-primary text-white gap-1" onClick={() => { setEditing(undefined); setOpen(true); }}>
            <Plus className="w-4 h-4" /> Add Client
          </Button>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 h-9" placeholder="Search clients..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {Object.entries(statusConfig).map(([v, { label }]) => <SelectItem key={v} value={v}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {isLoading ? Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-24" /></CardContent></Card>
          )) : clients?.map(client => (
            <motion.div key={client.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="border-border hover:border-primary/30 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{client.name}</p>
                        <p className="text-xs text-muted-foreground">{client.company}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${statusConfig[client.status]?.cls}`}>
                      {statusConfig[client.status]?.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div className="bg-muted/40 rounded p-2">
                      <p className="text-muted-foreground">Revenue</p>
                      <p className="font-semibold mt-0.5">₹{client.totalRevenue ? (client.totalRevenue / 100000).toFixed(1) + "L" : "—"}</p>
                    </div>
                    <div className="bg-muted/40 rounded p-2">
                      <p className="text-muted-foreground">Pending</p>
                      <p className={`font-semibold mt-0.5 ${client.pendingPayment ? "text-red-500" : ""}`}>
                        {client.pendingPayment ? `₹${(client.pendingPayment / 1000).toFixed(0)}k` : "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="outline" className="h-7 text-xs flex-1 gap-1" onClick={() => setCommClient(client as Client)}>
                      <MessageSquare className="w-3 h-3" /> History
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setEditing(client as Client); setOpen(true); }}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => handleDelete(client.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Client" : "Add Client"}</DialogTitle></DialogHeader>
          <ClientForm client={editing} onSuccess={() => setOpen(false)} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!commClient} onOpenChange={v => !v && setCommClient(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Communication History — {commClient?.name}</DialogTitle></DialogHeader>
          {commClient && <CommunicationPanel clientId={commClient.id} />}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
