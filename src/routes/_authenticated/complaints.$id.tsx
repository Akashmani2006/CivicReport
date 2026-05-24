import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Calendar, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { ComplaintMap } from "@/components/ComplaintMap";
import { useAuth } from "@/lib/auth-context";
import {
  getComplaint, updateComplaintStatus, deleteComplaint,
} from "@/services/complaints";
import {
  COMPLAINT_STATUSES, COMPLAINT_PRIORITIES,
  type ComplaintStatus, type ComplaintPriority,
} from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/complaints/$id")({
  component: ComplaintDetailsPage,
});

function ComplaintDetailsPage() {
  const { id } = Route.useParams();
  const { user, role } = useAuth();
  const nav = useNavigate();
  const qc = useQueryClient();
  const isAdmin = role === "admin";

  const { data: complaint, isLoading } = useQuery({
    queryKey: ["complaint", id],
    queryFn: () => getComplaint(id),
  });

  const [adminNotes, setAdminNotes] = useState("");

  const updateMut = useMutation({
    mutationFn: (patch: { status?: ComplaintStatus; priority?: ComplaintPriority; admin_notes?: string }) =>
      updateComplaintStatus(id, patch),
    onSuccess: () => {
      toast.success("Updated");
      qc.invalidateQueries({ queryKey: ["complaint", id] });
      qc.invalidateQueries({ queryKey: ["complaints-all"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Update failed"),
  });

  const delMut = useMutation({
    mutationFn: () => deleteComplaint(id),
    onSuccess: () => {
      toast.success("Deleted");
      nav({ to: "/dashboard" });
    },
    onError: (e: any) => toast.error(e.message ?? "Delete failed"),
  });

  if (isLoading) return <div className="text-muted-foreground">Loading...</div>;
  if (!complaint) return <div>Not found</div>;

  const canEdit = isAdmin || user?.id === complaint.user_id;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button variant="ghost" onClick={() => nav({ to: "/dashboard" })}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <Card>
        {complaint.image_url && (
          <div className="aspect-video w-full overflow-hidden rounded-t-xl bg-muted">
            <img src={complaint.image_url} alt={complaint.title} className="h-full w-full object-cover" />
          </div>
        )}
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{complaint.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge status={complaint.status} />
                <PriorityBadge priority={complaint.priority} />
                <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground">
                  {complaint.category}
                </span>
              </div>
            </div>
            {canEdit && (
              <Button variant="outline" size="sm" onClick={() => delMut.mutate()}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{complaint.description}</p>

          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {new Date(complaint.created_at).toLocaleString()}</span>
            {complaint.address && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {complaint.address}</span>}
          </div>

          {complaint.admin_notes && (
            <div className="rounded-md border bg-secondary/30 p-3 text-sm">
              <div className="text-xs font-medium uppercase text-muted-foreground">Admin notes</div>
              <p className="mt-1 whitespace-pre-wrap">{complaint.admin_notes}</p>
            </div>
          )}

          {complaint.latitude && complaint.longitude && (
            <ComplaintMap complaints={[complaint]} height="300px" center={[complaint.latitude, complaint.longitude]} />
          )}
        </CardContent>
      </Card>

      {isAdmin && (
        <Card>
          <CardHeader><h2 className="font-semibold">Admin actions</h2></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={complaint.status}
                  onValueChange={(v) => updateMut.mutate({ status: v as ComplaintStatus })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COMPLAINT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={complaint.priority}
                  onValueChange={(v) => updateMut.mutate({ priority: v as ComplaintPriority })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COMPLAINT_PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Add admin note</Label>
              <Textarea rows={3} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
              <Button
                size="sm"
                onClick={() => {
                  updateMut.mutate({ admin_notes: adminNotes });
                  setAdminNotes("");
                }}
                disabled={!adminNotes.trim()}
              >
                Save note
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
