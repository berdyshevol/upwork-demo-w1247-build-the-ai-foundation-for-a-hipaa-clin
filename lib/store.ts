// Visitor-written state (ADR 0001): lives in cookies, never in server memory.
// Raw pasted text is never stored: audit entries hold only verdict, types and counts.
import { cookies } from 'next/headers';
import type { PhiType, Verdict } from '@/plugin/hooks/lib/phi.mjs';

export interface AuditEntry {
  ts: string;
  verdict: Verdict;
  phiTypes: PhiType[];
  counts: Partial<Record<PhiType, number>>;
}

export interface Feedback {
  skillSlug: string;
  text: string;
  ts: string;
}

export interface DemoState {
  audit: AuditEntry[];
  feedback: Feedback[];
  published: string[]; // skill slugs whose seeded improvement run this visitor published
}

const AUDIT_COOKIE = 'cap-audit';
const SKILLS_COOKIE = 'cap-skills';
export const AUDIT_CAP = 20;
export const FEEDBACK_CAP = 10;
export const FEEDBACK_MAX_CHARS = 140;

const OPTS = { path: '/', httpOnly: true, sameSite: 'lax' as const, maxAge: 60 * 60 * 24 * 7 };

function parse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as T;
  } catch {
    return fallback;
  }
}

function encode(v: unknown): string {
  return Buffer.from(JSON.stringify(v), 'utf8').toString('base64url');
}

/** Safe in any server component, action or route handler. Never throws on a bad cookie. */
export async function readState(): Promise<DemoState> {
  const jar = await cookies();
  const audit = parse<AuditEntry[]>(jar.get(AUDIT_COOKIE)?.value, []);
  const skills = parse<{ feedback: Feedback[]; published: string[] }>(jar.get(SKILLS_COOKIE)?.value, {
    feedback: [],
    published: [],
  });
  return {
    audit: Array.isArray(audit) ? audit : [],
    feedback: Array.isArray(skills.feedback) ? skills.feedback : [],
    published: Array.isArray(skills.published) ? skills.published : [],
  };
}

/** Only from a server action or route handler. Newest first, capped. */
export async function appendAudit(entry: AuditEntry): Promise<AuditEntry[]> {
  const { audit } = await readState();
  const next = [entry, ...audit].slice(0, AUDIT_CAP);
  (await cookies()).set(AUDIT_COOKIE, encode(next), OPTS);
  return next;
}

export async function writeSkillsState(feedback: Feedback[], published: string[]): Promise<void> {
  (await cookies()).set(
    SKILLS_COOKIE,
    encode({ feedback: feedback.slice(0, FEEDBACK_CAP), published }),
    OPTS,
  );
}
