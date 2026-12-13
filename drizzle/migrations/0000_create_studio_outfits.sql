CREATE TABLE public.studio_outfits (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), collection_hash text NOT NULL, name text NOT NULL, outfit jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.studio_outfits TO service_role;
REVOKE ALL ON public.studio_outfits FROM anon, authenticated;
ALTER TABLE public.studio_outfits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service manages capability-scoped outfits" ON public.studio_outfits FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX studio_outfits_collection_created_idx ON public.studio_outfits (collection_hash, created_at DESC);