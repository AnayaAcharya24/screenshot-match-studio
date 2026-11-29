DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin','judge');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
CREATE INDEX IF NOT EXISTS user_roles_user_idx ON public.user_roles(user_id);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

DROP POLICY IF EXISTS "Users read own roles" ON public.user_roles;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.site_settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins insert settings" ON public.site_settings;
CREATE POLICY "Admins insert settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Admins update settings" ON public.site_settings;
CREATE POLICY "Admins update settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Public reads public settings" ON public.site_settings;
CREATE POLICY "Public reads public settings" ON public.site_settings FOR SELECT TO anon, authenticated
USING (key IN ('regOpen','regClose','submissionDeadline','shortlistDate','eventDate','finalDate','awardDate','venue','registrationFee','firstPrize','secondPrize','institution','address','facultyCoordinator','facultyPhone','contactEmail','studentCoordinators','contactPhone') OR public.has_role((select auth.uid()), 'admin'));

INSERT INTO public.site_settings (key) VALUES
 ('regOpen'),('regClose'),('submissionDeadline'),('shortlistDate'),('eventDate'),('finalDate'),('awardDate'),
 ('venue'),('registrationFee'),('firstPrize'),('secondPrize'),('institution'),('address'),
 ('facultyCoordinator'),('facultyPhone'),('contactEmail'),('studentCoordinators'),('contactPhone')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  body text NOT NULL DEFAULT '' CHECK (char_length(body) <= 4000),
  pinned boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS announcements_pub_idx ON public.announcements(published, pinned, created_at DESC);
GRANT SELECT ON public.announcements TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
GRANT ALL ON public.announcements TO service_role;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public reads published announcements" ON public.announcements;
CREATE POLICY "Public reads published announcements" ON public.announcements FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Admins insert announcements" ON public.announcements;
CREATE POLICY "Admins insert announcements" ON public.announcements FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Admins update announcements" ON public.announcements;
CREATE POLICY "Admins update announcements" ON public.announcements FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Admins delete announcements" ON public.announcements;
CREATE POLICY "Admins delete announcements" ON public.announcements FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code text NOT NULL UNIQUE,
  leader_name text NOT NULL, leader_email text NOT NULL, leader_phone text NOT NULL,
  leader_college text NOT NULL, leader_department text NOT NULL, leader_year text NOT NULL,
  leader_city text NOT NULL, leader_state text NOT NULL,
  partner_name text NOT NULL, partner_email text NOT NULL, partner_phone text NOT NULL,
  partner_college text NOT NULL, partner_department text NOT NULL, partner_year text NOT NULL,
  partner_city text NOT NULL, partner_state text NOT NULL,
  project_title text NOT NULL, problem_statement text NOT NULL, project_description text NOT NULL,
  innovation text NOT NULL, technology text NOT NULL, development_stage text NOT NULL,
  demo_link text,
  consent boolean NOT NULL CHECK (consent),
  status text NOT NULL DEFAULT 'registered' CHECK (status IN ('registered','verified','withdrawn','disqualified')),
  created_at timestamptz NOT NULL DEFAULT now(),
  leader_degree text NOT NULL DEFAULT '',
  partner_degree text NOT NULL DEFAULT '',
  leader_ug_eligible boolean NOT NULL DEFAULT false,
  partner_ug_eligible boolean NOT NULL DEFAULT false,
  rules_accepted boolean NOT NULL DEFAULT false,
  rules_accepted_at timestamptz,
  consent_at timestamptz,
  CHECK (lower(leader_email) <> lower(partner_email)),
  CHECK (leader_phone <> partner_phone)
);
CREATE UNIQUE INDEX IF NOT EXISTS registrations_leader_email_uq ON public.registrations (lower(leader_email));
CREATE INDEX IF NOT EXISTS registrations_partner_email_idx ON public.registrations (lower(partner_email));
CREATE INDEX IF NOT EXISTS registrations_created_idx ON public.registrations (created_at DESC);
GRANT SELECT, UPDATE ON public.registrations TO authenticated;
GRANT ALL ON public.registrations TO service_role;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read registrations" ON public.registrations;
CREATE POLICY "Admins read registrations" ON public.registrations FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Admins update registrations" ON public.registrations;
CREATE POLICY "Admins update registrations" ON public.registrations FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id uuid NOT NULL UNIQUE REFERENCES public.registrations(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  demo_url text, video_url text,
  files jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','shortlisted')),
  created_at timestamptz NOT NULL DEFAULT now(),
  registration_code text,
  acknowledged boolean NOT NULL DEFAULT false,
  acknowledged_at timestamptz,
  submitted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS projects_status_idx ON public.projects(status);
CREATE INDEX IF NOT EXISTS projects_registration_code_idx ON public.projects(registration_code);
COMMENT ON TABLE public.projects IS 'Team project submissions';
GRANT SELECT, UPDATE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Staff read projects" ON public.projects;
CREATE POLICY "Staff read projects" ON public.projects FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'judge'));
DROP POLICY IF EXISTS "Admins update projects" ON public.projects;
CREATE POLICY "Admins update projects" ON public.projects FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  judge_id uuid NOT NULL,
  scheme text NOT NULL DEFAULT 'seven_criteria_v1',
  social_impact smallint NOT NULL CHECK (social_impact BETWEEN 0 AND 25),
  innovation smallint NOT NULL CHECK (innovation BETWEEN 0 AND 15),
  problem_solving smallint NOT NULL CHECK (problem_solving BETWEEN 0 AND 15),
  functional smallint NOT NULL CHECK (functional BETWEEN 0 AND 15),
  ui_ux smallint NOT NULL CHECK (ui_ux BETWEEN 0 AND 10),
  technical smallint NOT NULL CHECK (technical BETWEEN 0 AND 10),
  presentation smallint NOT NULL CHECK (presentation BETWEEN 0 AND 10),
  total smallint GENERATED ALWAYS AS (social_impact + innovation + problem_solving + functional + ui_ux + technical + presentation) STORED,
  comments text CHECK (char_length(comments) <= 4000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, judge_id)
);
CREATE INDEX IF NOT EXISTS evaluations_judge_idx ON public.evaluations(judge_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.evaluations TO authenticated;
GRANT ALL ON public.evaluations TO service_role;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Judges read own, admins read all" ON public.evaluations;
CREATE POLICY "Judges read own, admins read all" ON public.evaluations FOR SELECT TO authenticated USING (judge_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Judges insert own" ON public.evaluations;
CREATE POLICY "Judges insert own" ON public.evaluations FOR INSERT TO authenticated WITH CHECK (judge_id = auth.uid() AND public.has_role(auth.uid(),'judge'));
DROP POLICY IF EXISTS "Judges update own" ON public.evaluations;
CREATE POLICY "Judges update own" ON public.evaluations FOR UPDATE TO authenticated USING (judge_id = auth.uid() AND public.has_role(auth.uid(),'judge')) WITH CHECK (judge_id = auth.uid());
DROP POLICY IF EXISTS "Admins delete evaluations" ON public.evaluations;
CREATE POLICY "Admins delete evaluations" ON public.evaluations FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.email_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  to_email text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','failed','cancelled')),
  registration_id uuid REFERENCES public.registrations(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  error_details text
);
CREATE INDEX IF NOT EXISTS email_queue_status_idx ON public.email_queue(status, created_at DESC);
CREATE INDEX IF NOT EXISTS email_queue_reg_idx ON public.email_queue(registration_id);
GRANT SELECT, UPDATE ON public.email_queue TO authenticated;
GRANT ALL ON public.email_queue TO service_role;
ALTER TABLE public.email_queue ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read emails" ON public.email_queue;
CREATE POLICY "Admins read emails" ON public.email_queue FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Admins update emails" ON public.email_queue;
CREATE POLICY "Admins update emails" ON public.email_queue FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "Admins read project files" ON storage.objects;
CREATE POLICY "Admins read project files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'project-files' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'judge')));