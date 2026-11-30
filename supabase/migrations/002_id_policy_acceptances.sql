-- ============================================================================
-- IntakeDock Policy Acceptances (Versioned & Timestamped Consent Audit Trail)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.id_policy_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES public.id_tenants(id) ON DELETE CASCADE,
  policy_key text NOT NULL,
  version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  user_agent text,
  CONSTRAINT id_policy_acceptances_unique UNIQUE (user_id, policy_key, version)
);

CREATE INDEX IF NOT EXISTS idx_id_policy_acceptances_user_id
  ON public.id_policy_acceptances (user_id);

ALTER TABLE public.id_policy_acceptances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own id_policy_acceptances" ON public.id_policy_acceptances;
CREATE POLICY "Users can view own id_policy_acceptances"
  ON public.id_policy_acceptances
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can record own id_policy_acceptances" ON public.id_policy_acceptances;
CREATE POLICY "Users can record own id_policy_acceptances"
  ON public.id_policy_acceptances
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND (
      EXISTS (
        SELECT 1 FROM public.id_tenants t
        WHERE t.id = tenant_id AND t.owner_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM public.id_tenant_memberships m
        WHERE m.tenant_id = tenant_id AND m.user_id = auth.uid() AND m.status = 'active'
      )
    )
  );
