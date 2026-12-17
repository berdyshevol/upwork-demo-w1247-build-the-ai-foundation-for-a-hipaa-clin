import { readState } from '@/lib/store';
import { FILES } from '@/lib/repo';
import { SourceLink } from '@/components/SourceLink';
import { DENSITY_THRESHOLD } from '@/plugin/hooks/lib/phi.mjs';
import { GuardPlayground } from './GuardPlayground';

export const dynamic = 'force-dynamic';

export default async function GuardPage() {
  const { audit } = await readState();
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">PHI guard playground</h1>
        <p className="max-w-3xl text-sm text-slate-600">
          The same deterministic rules the Claude Code hook runs on every prompt. Name, DOB, MRN, phone, email, SSN and
          address become typed tokens like <span className="token">[NAME]</span> and <span className="token">[MRN]</span>.
          A message is <strong>blocked</strong> if it contains an SSN or more than {DENSITY_THRESHOLD} identifiers (a
          record dump, not a question). Use synthetic data only.
        </p>
        <div className="flex flex-wrap gap-2">
          <SourceLink path={FILES.hook} label="View hook source" />
          <SourceLink path={FILES.masker} label="View masking rules" />
          <SourceLink path={FILES.hookConfig} label="View hooks.json" />
        </div>
      </div>
      <GuardPlayground initialAudit={audit} />
    </div>
  );
}
