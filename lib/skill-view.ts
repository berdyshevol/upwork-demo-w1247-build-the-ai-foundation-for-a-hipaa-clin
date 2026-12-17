import { getImprovementRun, type Skill, type HistoryEntry, type EvalScore } from '@/data/skills';

/** The skill as this visitor sees it: seed data plus any improvement run they published (cookie). */
export function viewSkill(skill: Skill, published: string[]): Skill & { publishedRun: boolean } {
  const run = getImprovementRun(skill.slug);
  if (!run || !published.includes(skill.slug)) return { ...skill, publishedRun: false };
  const passed = run.evalCases.filter((c) => c.pass).length;
  const history: HistoryEntry[] = [
    { version: run.toVersion, date: run.ranAt, department: run.feedbackFrom, summary: `Published from feedback: "${run.feedback}"` },
    ...skill.history,
  ];
  const evals: EvalScore[] = [{ version: run.toVersion, passed, total: run.evalCases.length, ranAt: run.ranAt }, ...skill.evals];
  return { ...skill, version: run.toVersion, updated: run.ranAt, history, evals, publishedRun: true };
}
