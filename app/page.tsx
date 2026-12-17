import Link from 'next/link';
import { SourceLink } from '@/components/SourceLink';
import { FILES, REPO_URL } from '@/lib/repo';
import { SKILLS } from '@/data/skills';
import { AGENT, AGENT_RUNS } from '@/data/agents';

export default function Home() {
  const pillars = [
    {
      href: '/skills',
      title: 'Shared skills catalog',
      stat: `${SKILLS.length} skills · 3 departments`,
      body: 'One versioned set of instructions for Front Desk, Billing and Clinical. Feedback turns into a proposed edit, the edit runs against eval cases, and a passing run ships a new version to everyone.',
      cta: 'Open the catalog',
    },
    {
      href: '/guard',
      title: 'HIPAA PHI guard',
      stat: '7 identifier types · deterministic',
      body: 'Names, DOB, MRN, phone, email, SSN and addresses become typed tokens before text reaches a model. SSNs and record dumps are blocked outright. The audit trail stores counts, never the text.',
      cta: 'Try the guard',
    },
    {
      href: '/agents',
      title: 'Scheduled cloud agent',
      stat: `${AGENT_RUNS.length} recent runs · cron ${AGENT.cron}`,
      body: 'A Claude Agent SDK script summarizes the morning schedule for the huddle. Every note goes through the same guard first, and each run logs how many identifiers were masked or blocked.',
      cta: 'See the run log',
    },
  ];
  return (
    <div className="space-y-10">
      <section className="max-w-3xl space-y-4">
        <p className="text-sm font-medium uppercase tracking-wide text-teal-700">Specialty clinic · internal AI foundation</p>
        <h1 className="text-3xl font-bold tracking-tight">The base layer for a clinic&apos;s AI tools, with PHI kept out of prompts and logs</h1>
        <p className="text-slate-600">
          This site is the visible half. The other half is a public repo that installs as a Claude Code plugin: the skills,
          the PHI hook, eval fixtures, an Agent SDK script and a GitHub Actions schedule. The web demo runs the same masking
          code the hook runs.
        </p>
        <div className="flex flex-wrap gap-2">
          <SourceLink path={FILES.manifest} label="View plugin manifest" />
          <a className="src" href={REPO_URL} target="_blank" rel="noreferrer">Open repo</a>
        </div>
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
{`/plugin marketplace add ${REPO_URL.replace('https://github.com/', '')}
/plugin install clinic-foundation@clinic-agent-platform`}
        </pre>
      </section>
      <section className="grid gap-5 md:grid-cols-3">
        {pillars.map((p) => (
          <Link key={p.href} href={p.href} className="card flex flex-col gap-3 transition hover:border-teal-600">
            <h2 className="text-lg font-semibold">{p.title}</h2>
            <p className="font-mono text-xs text-teal-700">{p.stat}</p>
            <p className="flex-1 text-sm text-slate-600">{p.body}</p>
            <span className="text-sm font-medium text-teal-800">{p.cta} →</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
