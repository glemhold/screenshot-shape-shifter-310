CREATE TABLE public.studio_assets (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), collection_hash text NOT NULL, name text NOT NULL, model text NOT NULL, category text NOT NULL, image text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.studio_assets TO service_role;
REVOKE ALL ON public.studio_assets FROM anon, authenticated;
ALTER TABLE public.studio_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service manages capability-scoped assets" ON public.studio_assets FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX studio_assets_collection_created_idx ON public.studio_assets (collection_hash, created_at DESC);