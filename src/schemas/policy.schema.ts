import { z } from 'zod';

export const PolicyKeySchema = z.enum([
  'terms_of_use',
  'privacy_gdpr',
  'cookie_policy',
  'refund_policy',
]);

export type PolicyKey = z.infer<typeof PolicyKeySchema>;

export const AcceptPolicyItemSchema = z
  .object({
    policyKey: PolicyKeySchema,
    version: z.string().trim().min(1).max(32),
  })
  .strict();

export const AcceptPoliciesPayloadSchema = z
  .object({
    acceptances: z.array(AcceptPolicyItemSchema).min(1).max(10),
  })
  .strict();

export type AcceptPoliciesPayload = z.infer<typeof AcceptPoliciesPayloadSchema>;

export interface PolicyDefinition {
  readonly key: PolicyKey;
  readonly title: string;
  readonly version: string;
  readonly updatedLabel: string;
  readonly summary: string;
  readonly sections: readonly { readonly heading: string; readonly body: string }[];
}

export const POLICY_CATALOG: readonly PolicyDefinition[] = [
  {
    key: 'terms_of_use',
    title: 'Terms of Use',
    version: 'v2026-11-30',
    updatedLabel: 'updated November 30, 2026',
    summary: 'Rules for operating your IntakeDock workspace, magic links, and document vaults.',
    sections: [
      {
        heading: '1. Platform Scope',
        body: 'IntakeDock (by GilByte Solutions) provides encrypted client document intake portals, AI legibility checks, and dossier exports billed in USD ($) or EUR (€).',
      },
      {
        heading: '2. Workspace & Client Responsibility',
        body: 'You are responsible for requesting only documents lawful for your engagement and protecting exported client dossiers under applicable privacy laws.',
      },
    ],
  },
  {
    key: 'privacy_gdpr',
    title: 'Privacy Policy & GDPR / LGPD',
    version: 'v2026-11-30',
    updatedLabel: 'updated November 30, 2026',
    summary: 'How we protect uploaded client files and enforce strict multi-tenant RLS isolation.',
    sections: [
      {
        heading: '1. Vault Isolation & Data Minimization',
        body: 'Every workspace vault is isolated using PostgreSQL Row Level Security (RLS) and private signed URLs. We never sell or share uploaded documents.',
      },
      {
        heading: '2. Your GDPR & LGPD Rights',
        body: 'You and your clients may request export or deletion of stored documents at any time via support@intakedock.app.',
      },
    ],
  },
  {
    key: 'cookie_policy',
    title: 'Cookie Policy',
    version: 'v2026-11-30',
    updatedLabel: 'updated November 30, 2026',
    summary: 'Essential session cookies only—no third-party ad tracking.',
    sections: [
      {
        heading: '1. Strictly Necessary Cookies',
        body: 'IntakeDock uses HTTP-only cookies via Supabase SSR strictly to authenticate your dashboard session and protect client upload tokens.',
      },
    ],
  },
  {
    key: 'refund_policy',
    title: 'Subscription & Refund Policy',
    version: 'v2026-11-30',
    updatedLabel: 'updated November 30, 2026',
    summary: '14-day free trial, USD/EUR billing via Paddle / Dodo Payments, and cancellations.',
    sections: [
      {
        heading: '1. Trial & Cancellation',
        body: 'Cancel anytime from Billing before your next renewal date. Initial charge refund requests within 14 days can be sent to support@intakedock.app.',
      },
    ],
  },
];
