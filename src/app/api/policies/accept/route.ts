import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AcceptPoliciesPayloadSchema, POLICY_CATALOG } from '@/schemas/policy.schema';

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody: unknown = await request.json();
    const parsed = AcceptPoliciesPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid policy payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const catalogMap = new Map(POLICY_CATALOG.map((p) => [p.key, p.version]));
    for (const item of parsed.data.acceptances) {
      const expectedVersion = catalogMap.get(item.policyKey);
      if (!expectedVersion || expectedVersion !== item.version) {
        return NextResponse.json(
          { error: `Invalid or outdated version for ${item.policyKey}` },
          { status: 400 }
        );
      }
    }

    const { data: owned } = await supabase
      .from('id_tenants')
      .select('id')
      .eq('owner_id', user.id)
      .limit(1)
      .maybeSingle();

    let tenantId = owned?.id ?? null;
    if (!tenantId) {
      const { data: membership } = await supabase
        .from('id_tenant_memberships')
        .select('tenant_id')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .limit(1)
        .maybeSingle();
      tenantId = membership?.tenant_id ?? null;
    }

    if (!tenantId) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const headerList = await headers();
    const userAgent = headerList.get('user-agent')?.slice(0, 500) ?? null;
    const acceptedAt = new Date().toISOString();

    const rows = parsed.data.acceptances.map((item) => ({
      user_id: user.id,
      tenant_id: tenantId,
      policy_key: item.policyKey,
      version: item.version,
      accepted_at: acceptedAt,
      user_agent: userAgent,
    }));

    const { error: upsertError } = await supabase
      .from('id_policy_acceptances')
      .upsert(rows, { onConflict: 'user_id,policy_key,version' });

    if (upsertError) {
      return NextResponse.json(
        { error: 'Failed to record policy acceptance', details: upsertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, acceptedAt });
  } catch {
    return NextResponse.json({ error: 'Unexpected server error' }, { status: 500 });
  }
}
