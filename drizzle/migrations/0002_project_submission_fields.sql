ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS registration_code text,
  ADD COLUMN IF NOT EXISTS acknowledged boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS acknowledged_at timestamptz,
  ADD COLUMN IF NOT EXISTS submitted_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.projects DROP CONSTRAINT IF EXISTS projects_description_check;
CREATE INDEX IF NOT EXISTS projects_registration_code_idx ON public.projects(registration_code);