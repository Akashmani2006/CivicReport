
-- 1. Restrict complaints SELECT
DROP POLICY IF EXISTS "Authenticated view all complaints" ON public.complaints;
CREATE POLICY "Users view own complaints; admins all"
ON public.complaints
FOR SELECT
TO authenticated
USING ((auth.uid() = user_id) OR public.has_role(auth.uid(), 'admin'::app_role));

-- 2. Restrict upload to user's own folder
DROP POLICY IF EXISTS "Authenticated upload complaint images" ON storage.objects;
CREATE POLICY "Users upload own complaint images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'complaint-images'
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

-- 3. Remove broad public SELECT (listing) policy.
-- Public bucket files remain accessible via their public CDN URL (getPublicUrl), which bypasses RLS.
DROP POLICY IF EXISTS "Public read complaint images" ON storage.objects;

-- 4. Lock down has_role execute. Used only inside RLS policies (runs as definer there).
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon, authenticated;
