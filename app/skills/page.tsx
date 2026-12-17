import Link from 'next/link';
import { DEPARTMENTS, SKILLS, type Department } from '@/data/skills';
import { readState } from '@/lib/store';
import { viewSkill } from '@/lib/skill-view';
import { FILES } from '@/lib/repo';
import { SourceLink } from '@/components/SourceLink';

export const dynamic = 'force-dynamic';

export default async function SkillsPage({ searchParams }: { searchParams: Promise<{ dept?: string }> }) {
  const { dept } = await searchParams;
  const active = DEPARTMENTS.includes(dept as Department) ? (dept as Department) : null;
  const { published } = await readState();
  const skills = SKILLS.filter((s) => !active || s.department === active).map((s) => viewSkill(s, published));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Shared skills</h1>
        <p className="max-w-3xl text-sm text-slate-600">
          One copy of each skill, owned by a department and used by all of them. A version ships only after its eval cases
          pass, and every department gets it at the same time.
        </p>
        <SourceLink path={FILES.skills} label="View skills folder" />
      </div>
      <div className="flex gap-2 text-sm">
        {[null, ...DEPARTMENTS].map((d) => (
          <Link
            key={d ?? 'all'}
            href={d ? `/skills?dept=${encodeURIComponent(d)}` : '/skills'}
            className={`rounded-full border px-3 py-1 ${active === d ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white hover:border-teal-600'}`}
          >
            {d ?? 'All'}
          </Link>
        ))}
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="w-full">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="th">Skill</th>
              <th className="th">Department</th>
              <th className="th">Version</th>
              <th className="th">Last updated</th>
              <th className="th">Latest evals</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((s) => (
              <tr key={s.slug} data-testid="skill-row" className="border-b border-slate-100 last:border-0">
                <td className="td">
                  <Link href={`/skills/${s.slug}`} className="font-medium text-teal-800 hover:underline">
                    {s.name}
                  </Link>
                  <p className="text-xs text-slate-500">{s.description}</p>
                </td>
                <td className="td whitespace-nowrap">{s.department}</td>
                <td className="td font-mono">{s.version}</td>
                <td className="td whitespace-nowrap font-mono text-xs">{s.updated}</td>
                <td className="td font-mono text-xs">
                  {s.evals[0].passed}/{s.evals[0].total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
