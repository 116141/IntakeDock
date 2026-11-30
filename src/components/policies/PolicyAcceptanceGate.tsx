'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Circle, ShieldCheck, X } from 'lucide-react';
import {
  POLICY_CATALOG,
  type PolicyDefinition,
  type PolicyKey,
} from '@/schemas/policy.schema';

interface PolicyAcceptanceGateProps {
  readonly tenantName: string;
  readonly initialAgreedKeys: readonly PolicyKey[];
}

export function PolicyAcceptanceGate({
  tenantName,
  initialAgreedKeys,
}: PolicyAcceptanceGateProps) {
  const router = useRouter();
  const [agreedKeys, setAgreedKeys] = useState<Set<PolicyKey>>(
    () => new Set(initialAgreedKeys)
  );
  const [activePolicy, setActivePolicy] = useState<PolicyDefinition | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allAgreed = POLICY_CATALOG.every((p) => agreedKeys.has(p.key));

  function markAgreed(key: PolicyKey) {
    setAgreedKeys((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    setActivePolicy(null);
  }

  async function handleConfirmAndContinue() {
    if (!allAgreed || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/policies/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          acceptances: POLICY_CATALOG.map((p) => ({
            policyKey: p.key,
            version: p.version,
          })),
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(body.error ?? 'Could not save acceptance. Please try again.');
        setIsSubmitting(false);
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg('Network error while saving policy acceptance.');
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#0C0C14] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-[#EAE6F5] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-gradient-to-br from-[#F5F3FF] via-[#FDFCFE] to-[#EEF2FF] p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#EAE6F5]">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-8">
              <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-[#1B1340]">
                IntakeDock
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-[#EAE6F5] px-3 py-1 text-xs font-medium text-[#4F46E5] mb-4">
              Workspace: {tenantName}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#1B1340] leading-tight">
              Simple, transparent{' '}
              <span className="text-[#4F46E5]">policies for your vault.</span>
            </h1>
            <p className="mt-4 text-sm text-[#5A5672] leading-relaxed">
              Before opening your client document requests and encrypted vault, please
              review and accept our current workspace policies.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#EAE6F5]/80 text-xs text-[#6B6684] space-y-1.5">
            <p className="font-semibold text-[#1B1340]">GilByte Solutions Compliance</p>
            <p>
              All acceptances are recorded with version ID and UTC timestamp for GDPR,
              LGPD, and payment compliance.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#1B1340]">
              Review and accept our policies
            </h2>
            <p className="mt-1.5 text-sm text-[#5A5672]">
              Please read each document before you continue. Your acceptance is
              recorded with a timestamp and version.
            </p>

            <div className="mt-6 space-y-3">
              {POLICY_CATALOG.map((policy) => {
                const isAgreed = agreedKeys.has(policy.key);
                return (
                  <div
                    key={policy.key}
                    className={`flex items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${
                      isAgreed
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-[#EAE6F5] bg-white hover:border-[#C7BDF0]'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => (isAgreed ? undefined : markAgreed(policy.key))}
                        aria-label={`Mark ${policy.title} as agreed`}
                        className="mt-0.5 shrink-0 focus-visible:outline-2 focus-visible:outline-[#4F46E5] rounded-full"
                      >
                        {isAgreed ? (
                          <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                            <Check className="w-4 h-4" strokeWidth={2.5} />
                          </span>
                        ) : (
                          <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center hover:bg-[#EDE9FE] hover:text-[#4F46E5]">
                            <Circle className="w-4 h-4" />
                          </span>
                        )}
                      </button>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-[#1B1340]">
                            {policy.title}
                          </span>
                          {isAgreed && (
                            <span className="inline-flex items-center rounded-md bg-amber-100/80 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              Agreed
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#6B6684]">
                          {policy.version} &bull; {policy.updatedLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActivePolicy(policy)}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-[#D8D2EC] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B1340] hover:border-[#4F46E5] hover:text-[#4F46E5] focus-visible:outline-2 focus-visible:outline-[#4F46E5] transition-colors cursor-pointer"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[#EAE6F5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {errorMsg ? (
              <p className="text-xs font-medium text-red-600">{errorMsg}</p>
            ) : (
              <p className="text-xs text-[#6B6684]">
                {agreedKeys.size} of {POLICY_CATALOG.length} policies reviewed
              </p>
            )}

            <button
              type="button"
              disabled={!allAgreed || isSubmitting}
              onClick={handleConfirmAndContinue}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#4338CA] disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#4F46E5] transition-colors cursor-pointer"
            >
              <span>{isSubmitting ? 'Saving...' : 'Accept & Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {activePolicy && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="policy-modal-title"
        >
          <div className="w-full max-w-xl bg-white rounded-2xl border border-[#EAE6F5] shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-[#EAE6F5] flex items-center justify-between">
              <div>
                <h3 id="policy-modal-title" className="font-bold text-base text-[#1B1340]">
                  {activePolicy.title}
                </h3>
                <p className="text-xs text-[#6B6684]">
                  {activePolicy.version} &bull; {activePolicy.updatedLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="p-1.5 rounded-lg text-[#6B6684] hover:bg-slate-100"
                aria-label="Close policy modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm text-[#3F3B57]">
              <p className="text-xs bg-[#F8F7FC] border border-[#EAE6F5] rounded-xl p-3 text-[#5A5672]">
                {activePolicy.summary}
              </p>
              {activePolicy.sections.map((sec) => (
                <div key={sec.heading}>
                  <h4 className="font-semibold text-[#1B1340] mb-1">{sec.heading}</h4>
                  <p className="leading-relaxed text-xs sm:text-sm">{sec.body}</p>
                </div>
              ))}
            </div>

            <div className="px-6 py-4 border-t border-[#EAE6F5] bg-[#F8F7FC] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="rounded-xl border border-[#D8D2EC] bg-white px-4 py-2 text-xs font-semibold text-[#1B1340] hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => markAgreed(activePolicy.key)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>I Agree to {activePolicy.title}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
