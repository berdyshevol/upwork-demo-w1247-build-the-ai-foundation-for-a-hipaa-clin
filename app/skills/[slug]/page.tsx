import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getImprovementRun, getSkill } from '@/data/skills';
import { FEEDBACK_MAX_CHARS, readState } from '@/lib/store';
import { viewSkill } from '@/lib/skill-view';
import { FILES } from '@/lib/repo';
import { SourceLink } from '@/components/SourceLink';
import { publishRun, submitFeedback } from '@/app/actions';
import { SkillTryout } from './SkillTryout';

export const dynamic = 'force-dynamic';

const LOOP_STEPS = ['Feedback', 'Edit', 'Evals', 'New version'];

export default async function SkillPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seed = getSkill(slug);
  if (!seed) notFound();
  const state = await readState();
  const skill = viewSkill(seed, state.published);
  const run = getImprovementRun(slug);
  const feedback = state.feedback.filter((f) => f.skillSlug === slug);
  const passed = run ? run.evalCases.filter((c) => c.pass).length : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href="/skills" className="text-sm text-slate-500 hover:text-teal-800">← All skills</Link>
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="text-2xl font-bold">{skill.name}</h1>
          <span data-testid="current-version" className="rounded bg-teal-100 px-2 py-0.5 font-mono text-sm text-teal-900">
            {skill.version}
          </span>
          <span className="text-sm text-slate-500">Owner: {skill.department} · updated {skill.updated}</span>
        </div>
        <p className="text-sm text-slate-600">{skill.description}</p>
        <div className="flex flex-wrap gap-2">
          <SourceLink path={FILES.skill(slug)} label="View skill file" />
          {run && <SourceLink path={FILES.evals(slug)} label="View eval fixtures" />}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-2">
          <h2 className="font-semibold">Instructions ({seed.version})</h2>
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs leading-relaxed">{seed.instructions}</pre>
        </section>
        <div className="space-y-6">
          <section className="card space-y-2">
            <h2 className="font-semibold">Change history</h2>
            <table data-testid="history" className="w-full">
              <thead>
                <tr>
                  <th className="th">Version</th>
                  <th className="th">Department</th>
                  <th className="th">Summary</th>
                </tr>
              </thead>
              <tbody>
                {skill.history.map((h) => (
                  <tr key={h.version} className="border-t border-slate-100">
                    <td className="td font-mono">{h.version}<div className="text-[10px] text-slate-400">{h.date}</div></td>
                    <td className="td whitespace-nowrap">{h.department}</td>
                    <td className="td text-slate-600">{h.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="card space-y-2">
            <h2 className="font-semibold">Eval results per version</h2>
            <ul data-testid="eval-scores" className="space-y-1.5">
              {skill.evals.map((e) => (
                <li key={e.version} className="flex items-center gap-3 text-sm">
                  <span className="w-12 font-mono">{e.version}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded bg-slate-100">
                    <span
                      className={`block h-full ${e.passed === e.total ? 'bg-emerald-500' : 'bg-amber-500'}`}
                      style={{ width: `${(e.passed / e.total) * 100}%` }}
                    />
                  </span>
                  <span className="w-10 text-right font-mono">{e.passed}/{e.total}</span>
                  <span className="text-xs text-slate-400">{e.ranAt}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section data-testid="improvement-loop" className="card space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-semibold">Improvement loop</h2>
          <ol className="flex flex-wrap items-center gap-1 text-xs">
            {LOOP_STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-1">
                <span className="rounded-full bg-slate-100 px-2 py-0.5">{i + 1}. {s}</span>
                {i < LOOP_STEPS.length - 1 && <span className="text-slate-400">→</span>}
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Proposed changes</h3>
          {feedback.length === 0 ? (
            <p className="text-sm text-slate-500">No feedback from you yet. Submit some below and it enters the loop as a proposed change.</p>
          ) : (
            <ul className="space-y-1.5">
              {feedback.map((f, i) => (
                <li key={`${f.ts}-${i}`} data-testid="proposed-change" className="flex items-start gap-2 rounded-lg border border-slate-200 p-2 text-sm">
                  <span className="rounded bg-sky-100 px-1.5 py-0.5 text-xs font-medium text-sky-800">proposed</span>
                  <span className="flex-1">{f.text}</span>
                  <span className="text-xs text-slate-400">step 1 of 4 · awaiting edit</span>
                </li>
              ))}
            </ul>
          )}
          <form action={submitFeedback} className="flex flex-col gap-2 sm:flex-row">
            <input type="hidden" name="slug" value={slug} />
            <label htmlFor="feedback" className="sr-only">Your feedback</label>
            <input
              id="feedback"
              name="text"
              required
              maxLength={FEEDBACK_MAX_CHARS}
              placeholder='e.g. "include CPT code in subject line"'
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button className="btn" type="submit">Submit feedback</button>
          </form>
          <p className="text-xs text-slate-400">Feedback is masked by the PHI guard before it is saved, and kept in your cookie (last 10).</p>
        </div>

        {run && (
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-sm font-semibold">Seeded improvement run · {run.ranAt}</h3>
              <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs text-white">{run.fromVersion} → {run.toVersion}</span>
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                {passed}/{run.evalCases.length} passing
              </span>
            </div>
            <p className="text-sm text-slate-600">
              <span className="font-medium">Feedback ({run.feedbackFrom}):</span> &ldquo;{run.feedback}&rdquo;
            </p>
            <pre data-testid="diff" className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs leading-relaxed">
              {run.diff.map((d, i) => (
                <div
                  key={i}
                  className={d.kind === 'add' ? 'text-emerald-300' : d.kind === 'del' ? 'text-red-300 line-through' : 'text-slate-400'}
                >
                  {d.kind === 'add' ? '+ ' : d.kind === 'del' ? '- ' : '  '}
                  {d.text}
                </div>
              ))}
            </pre>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="th">Case</th>
                  <th className="th">Example input (masked)</th>
                  <th className="th">Expected</th>
                  <th className="th">Result</th>
                </tr>
              </thead>
              <tbody>
                {run.evalCases.map((c) => (
                  <tr key={c.id} data-testid="eval-case" className="border-t border-slate-100">
                    <td className="td font-mono text-xs">{c.id}</td>
                    <td className="td">{c.input}</td>
                    <td className="td text-slate-600">{c.expected}</td>
                    <td className="td">
                      <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${c.pass ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                        {c.pass ? 'pass' : 'fail'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 p-3 text-sm">
              {skill.publishedRun ? (
                <span className="font-medium text-emerald-800">
                  {run.toVersion} is live for {run.departments.join(', ')}.
                </span>
              ) : (
                <form action={publishRun}>
                  <input type="hidden" name="slug" value={slug} />
                  <button className="btn" type="submit">Publish {run.toVersion} to all departments</button>
                </form>
              )}
              <span className="text-xs text-slate-500">
                Eval cases ran locally against the plugin&apos;s fixtures; no evals run from this site. Publishing here only changes your view (cookie).
              </span>
            </div>
          </div>
        )}
      </section>

      <SkillTryout slug={slug} name={skill.name} version={seed.version} instructions={seed.instructions} sample={seed.sampleInput} />
    </div>
  );
}
