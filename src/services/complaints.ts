// Complaint service layer — all DB access centralized here.
import { supabase } from "@/integrations/supabase/client";
import type { ComplaintStatus, ComplaintPriority } from "@/lib/constants";

export interface Complaint {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  image_url: string | null;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewComplaint {
  title: string;
  description: string;
  category: string;
  image_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  priority?: ComplaintPriority;
}

export async function listComplaints(opts?: { userId?: string }) {
  let q = supabase.from("complaints").select("*").order("created_at", { ascending: false });
  if (opts?.userId) q = q.eq("user_id", opts.userId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Complaint[];
}

export async function getComplaint(id: string) {
  const { data, error } = await supabase.from("complaints").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Complaint | null;
}

export async function createComplaint(input: NewComplaint & { user_id: string }) {
  const { data, error } = await supabase.from("complaints").insert(input).select().single();
  if (error) throw error;
  return data as Complaint;
}

export async function updateComplaintStatus(
  id: string,
  patch: { status?: ComplaintStatus; priority?: ComplaintPriority; admin_notes?: string },
) {
  const { data, error } = await supabase
    .from("complaints")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Complaint;
}

export async function deleteComplaint(id: string) {
  const { error } = await supabase.from("complaints").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadComplaintImage(file: File, userId: string) {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("complaint-images").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("complaint-images").getPublicUrl(path);
  return data.publicUrl;
}
