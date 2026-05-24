import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { MapPin, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import { useGeolocation } from "@/hooks/useGeolocation";
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITIES, type ComplaintPriority } from "@/lib/constants";
import { createComplaint, uploadComplaintImage } from "@/services/complaints";

export const Route = createFileRoute("/_authenticated/raise")({
  component: RaisePage,
});

function RaisePage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const geo = useGeolocation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(COMPLAINT_CATEGORIES[0]);
  const [priority, setPriority] = useState<ComplaintPriority>("Medium");
  const [address, setAddress] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !description.trim()) {
      toast.error("Please fill in title and description");
      return;
    }
    setSubmitting(true);
    try {
      let imageUrl: string | null = null;
      if (file) imageUrl = await uploadComplaintImage(file, user.id);
      await createComplaint({
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        image_url: imageUrl,
        latitude: geo.coords?.latitude ?? null,
        longitude: geo.coords?.longitude ?? null,
        address: address.trim() || null,
      });
      toast.success("Complaint submitted");
      nav({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Raise a complaint</CardTitle>
          <CardDescription>Help your city respond faster — share what's wrong.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Large pothole on Main St" />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COMPLAINT_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as ComplaintPriority)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COMPLAINT_PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the issue, when you noticed it, and any safety concerns." />
            </div>

            <div className="space-y-2">
              <Label htmlFor="addr">Address / landmark (optional)</Label>
              <Input id="addr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Near 5th Avenue, opposite metro station" />
            </div>

            <div className="space-y-2">
              <Label>Location</Label>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" onClick={geo.request} disabled={geo.loading}>
                  {geo.loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MapPin className="mr-2 h-4 w-4" />}
                  Use current location
                </Button>
                {geo.coords && (
                  <span className="text-xs text-muted-foreground">
                    {geo.coords.latitude.toFixed(5)}, {geo.coords.longitude.toFixed(5)}
                  </span>
                )}
                {geo.error && <span className="text-xs text-destructive">{geo.error}</span>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="img">Photo</Label>
              <label htmlFor="img" className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed p-6 text-sm text-muted-foreground hover:bg-secondary/40">
                <Upload className="h-4 w-4" />
                {file ? file.name : "Click to upload an image"}
              </label>
              <input id="img" type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Submit complaint
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
