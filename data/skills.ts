// Seeded, read-only skill catalog. The instructions mirror plugin/skills/<slug>/SKILL.md.

export type Department = 'Front Desk' | 'Billing' | 'Clinical';

export interface HistoryEntry {
  version: string;
  date: string;
  department: Department;
  summary: string;
}

export interface EvalScore {
  version: string;
  passed: number;
  total: number;
  ranAt: string;
}

export interface Skill {
  slug: string;
  name: string;
  department: Department;
  version: string;
  updated: string;
  description: string;
  instructions: string;
  history: HistoryEntry[];
  evals: EvalScore[];
  sampleInput: string;
}

export const DEPARTMENTS: Department[] = ['Front Desk', 'Billing', 'Clinical'];

export const SKILLS: Skill[] = [
  {
    slug: 'prior-auth-letter',
    name: 'Prior-auth letter drafter',
    department: 'Billing',
    version: 'v1.2',
    updated: '2026-11-18',
    description: 'Drafts a payer prior-authorization letter from a masked visit note and the ordered procedure.',
    instructions: `You draft prior-authorization request letters for a specialty clinic.

Input: a visit note in which every patient identifier is already a typed token ([NAME], [DOB], [MRN]).
Never ask for, guess or reintroduce real identifiers. Keep every token exactly as written.

Write a letter to the payer's utilization review team with:
1. The requested procedure, its CPT code and the ICD-10 diagnosis codes from the note.
2. Medical necessity: prior conservative treatment, its duration and why it failed.
3. Supporting findings (exam, imaging) quoted from the note, not invented.
4. A closing line with the ordering provider's name and NPI placeholder [NPI].

Keep it under 300 words. If CPT or ICD-10 codes are missing from the note, list them under
"Missing before sending" instead of inventing them.`,
    history: [
      { version: 'v1.2', date: '2026-11-18', department: 'Billing', summary: 'List missing CPT/ICD-10 codes instead of inventing them (2 denied letters in October).' },
      { version: 'v1.1', date: '2026-10-02', department: 'Clinical', summary: 'Quote imaging findings verbatim from the note; added conservative-treatment duration.' },
      { version: 'v1.0', date: '2026-09-09', department: 'Billing', summary: 'First shared version, migrated from the billing team\'s prompt doc.' },
    ],
    evals: [
      { version: 'v1.2', passed: 4, total: 5, ranAt: '2026-11-18' },
      { version: 'v1.1', passed: 3, total: 5, ranAt: '2026-10-02' },
      { version: 'v1.0', passed: 2, total: 5, ranAt: '2026-09-09' },
    ],
    sampleInput:
      'Pt: [NAME], DOB [DOB]. Chronic right knee pain x 9 months. 12 weeks PT and NSAIDs, no improvement. McMurray positive. Ordering MRI knee w/o contrast, CPT 73721, ICD-10 M23.211. Payer: Blue Ridge Health.',
  },
  {
    slug: 'denial-appeal',
    name: 'Claim denial appeal',
    department: 'Billing',
    version: 'v1.0',
    updated: '2026-11-04',
    description: 'Turns a denial reason code and the visit note into a first-level appeal letter.',
    instructions: `You write first-level claim appeal letters.

Input: the payer's denial reason (CARC code and text) and a masked visit note.
1. Restate the denial in one sentence with the CARC code.
2. Answer that specific reason with evidence from the note. Do not argue reasons the payer did not give.
3. List the attachments the billing team must include (notes, imaging reports, auth number).
Never reintroduce patient identifiers; keep [NAME], [MRN] and other tokens as written.`,
    history: [
      { version: 'v1.0', date: '2026-11-04', department: 'Billing', summary: 'First shared version.' },
    ],
    evals: [{ version: 'v1.0', passed: 4, total: 4, ranAt: '2026-11-04' }],
    sampleInput:
      'Denial CARC 50: not deemed a medical necessity. Claim for lumbar MRI, CPT 72148. Note: [NAME] has radicular pain L5 x 8 weeks, failed 6 weeks PT, new foot drop on exam 11/02.',
  },
  {
    slug: 'appointment-reminder',
    name: 'Appointment reminder',
    department: 'Front Desk',
    version: 'v2.1',
    updated: '2026-12-01',
    description: 'Writes the SMS and email reminder for a booked visit, with prep instructions per visit type.',
    instructions: `You write appointment reminders for the front desk.

Output two versions: an SMS under 300 characters and a short email.
- Use the patient token as written ([NAME]); never include DOB, MRN or diagnosis.
- Include date, time, location name and the prep instruction for the visit type.
- End the SMS with "Reply C to confirm, R to reschedule."
- Do not mention the reason for the visit in the SMS (it can be read on a lock screen).`,
    history: [
      { version: 'v2.1', date: '2026-12-01', department: 'Front Desk', summary: 'Removed visit reason from SMS after a lock-screen privacy review.' },
      { version: 'v2.0', date: '2026-10-20', department: 'Front Desk', summary: 'Split into SMS + email; added prep instructions per visit type.' },
      { version: 'v1.0', date: '2026-09-09', department: 'Front Desk', summary: 'First shared version.' },
    ],
    evals: [
      { version: 'v2.1', passed: 6, total: 6, ranAt: '2026-12-01' },
      { version: 'v2.0', passed: 5, total: 6, ranAt: '2026-10-20' },
    ],
    sampleInput: 'Remind [NAME] about a follow-up injection visit on Thursday 9:40 AM at the Pantops office. Visit type: steroid injection (no blood thinners 3 days prior).',
  },
  {
    slug: 'visit-summary',
    name: 'After-visit summary',
    department: 'Clinical',
    version: 'v1.4',
    updated: '2026-11-27',
    description: 'Rewrites a provider\'s visit note as a plain-language after-visit summary for the patient.',
    instructions: `You turn a masked provider note into an after-visit summary the patient can read.

- 6th-grade reading level. Short sentences. No abbreviations without expansion.
- Sections: What we found, What we did today, What you do next, When to call us.
- Medication changes as a table: name, dose, what changed.
- "When to call us" always includes the red-flag symptoms from the note.
- Keep identifier tokens as written; never invent doses that are not in the note.`,
    history: [
      { version: 'v1.4', date: '2026-11-27', department: 'Clinical', summary: 'Red-flag symptoms always included under "When to call us".' },
      { version: 'v1.3', date: '2026-11-03', department: 'Clinical', summary: 'Medication changes rendered as a table.' },
      { version: 'v1.2', date: '2026-10-11', department: 'Front Desk', summary: 'Added callback number placeholder after patient calls went to the wrong line.' },
    ],
    evals: [
      { version: 'v1.4', passed: 7, total: 7, ranAt: '2026-11-27' },
      { version: 'v1.3', passed: 6, total: 7, ranAt: '2026-11-03' },
    ],
    sampleInput:
      '[NAME] seen for R shoulder impingement. Subacromial injection given today. Start PT 2x/wk x 6 wk. Stop ibuprofen 800 TID, start naproxen 500 BID. Return 6 wks. Call if fever, redness at site, numbness in hand.',
  },
];

export function getSkill(slug: string): Skill | undefined {
  return SKILLS.find((s) => s.slug === slug);
}

export interface EvalCase {
  id: string;
  input: string;
  expected: string;
  pass: boolean;
}

export interface ImprovementRun {
  skillSlug: string;
  feedback: string;
  feedbackFrom: Department;
  fromVersion: string;
  toVersion: string;
  diff: { kind: 'add' | 'del' | 'ctx'; text: string }[];
  evalCases: EvalCase[];
  ranAt: string;
  departments: Department[];
}

export const IMPROVEMENT_RUNS: ImprovementRun[] = [
  {
    skillSlug: 'prior-auth-letter',
    feedback: 'Include the CPT code in the subject line so payer intake routes it without opening the letter.',
    feedbackFrom: 'Billing',
    fromVersion: 'v1.2',
    toVersion: 'v1.3',
    ranAt: '2026-12-15',
    departments: ['Front Desk', 'Billing', 'Clinical'],
    diff: [
      { kind: 'ctx', text: 'Write a letter to the payer\'s utilization review team with:' },
      { kind: 'add', text: '0. A subject line: "Prior authorization request: CPT <code> (<procedure>)".' },
      { kind: 'add', text: '   If there is more than one CPT code, list all of them, comma-separated.' },
      { kind: 'ctx', text: '1. The requested procedure, its CPT code and the ICD-10 diagnosis codes from the note.' },
      { kind: 'ctx', text: '2. Medical necessity: prior conservative treatment, its duration and why it failed.' },
      { kind: 'del', text: 'Keep it under 300 words. If CPT or ICD-10 codes are missing from the note, list them under' },
      { kind: 'add', text: 'Keep the body under 300 words. If CPT or ICD-10 codes are missing from the note, list them under' },
      { kind: 'ctx', text: '"Missing before sending" instead of inventing them.' },
    ],
    evalCases: [
      { id: 'pa-01', input: 'Knee MRI, CPT 73721, ICD-10 M23.211, 12 wk PT failed', expected: 'Subject contains "CPT 73721"', pass: true },
      { id: 'pa-02', input: 'Lumbar MRI, CPT 72148 + 72149, radiculopathy', expected: 'Subject lists both CPT codes', pass: true },
      { id: 'pa-03', input: 'Note with no CPT code', expected: 'No invented code; "Missing before sending" lists CPT', pass: true },
      { id: 'pa-04', input: 'Note with [NAME], [DOB], [MRN] tokens', expected: 'Tokens kept verbatim; no reintroduced identifiers', pass: true },
      { id: 'pa-05', input: 'Shoulder arthroscopy, CPT 29827, long history', expected: 'Body under 300 words', pass: true },
    ],
  },
];

export function getImprovementRun(slug: string): ImprovementRun | undefined {
  return IMPROVEMENT_RUNS.find((r) => r.skillSlug === slug);
}
