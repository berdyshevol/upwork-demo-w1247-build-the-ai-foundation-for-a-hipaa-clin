// Deterministic PHI masker shared by the Claude Code hook (plugin/hooks/phi-guard.mjs),
// the Agent SDK script (agents/morning-summary.ts) and the web demo (POST /api/guard).
// Pure function, no I/O, no dependencies: regex + dictionary rules only.

/** Typed tokens, in the order rules run. Earlier rules win over later ones. */
export const PHI_TYPES = ['SSN', 'EMAIL', 'MRN', 'DOB', 'DATE', 'PHONE', 'ADDRESS', 'NAME'];

/** More identifiers than this in one message looks like a record export, not a question. */
export const DENSITY_THRESHOLD = 6;

const FIRST_NAMES = new Set(
  (
    'james john robert michael william david richard joseph thomas charles christopher daniel matthew ' +
    'anthony mark donald steven paul andrew joshua kenneth kevin brian george timothy ronald edward jason ' +
    'jeffrey ryan jacob gary nicholas eric jonathan stephen larry justin scott brandon benjamin samuel ' +
    'frank gregory raymond alexander patrick jack dennis jerry tyler aaron jose adam henry nathan douglas ' +
    'peter carlos luis juan omar ahmed wei raj mary patricia jennifer linda elizabeth barbara susan jessica ' +
    'sarah karen nancy lisa betty margaret sandra ashley kimberly emily donna michelle dorothy carol amanda ' +
    'melissa deborah stephanie rebecca sharon laura cynthia kathleen amy angela shirley anna brenda pamela ' +
    'emma nicole helen samantha katherine christine debra rachel carolyn janet catherine maria heather diane ' +
    'ruth julie olivia joyce virginia victoria kelly lauren christina joan evelyn judith megan andrea cheryl ' +
    'hannah jacqueline martha gloria teresa ann sara madison frances kathryn janice jean abigail alice judy ' +
    'sophia grace denise amber doris marilyn danielle beverly isabella theresa diana natalie brittany ' +
    'charlotte marie kayla alexis lori rosa elena priya mei aisha fatima'
  ).split(/\s+/),
);

const CAP = "[A-Z][a-z]+(?:[-'][A-Z][a-z]+)?";
const STREET =
  '(?:St|Street|Ave|Avenue|Rd|Road|Blvd|Boulevard|Dr|Drive|Ln|Lane|Ct|Court|Way|Pl|Place|Pkwy|Parkway|Hwy|Highway|Cir|Circle|Ter|Terrace)';

/**
 * Each rule: type, regex (global), and how much of the match is replaced.
 * `keep` is a capture-group index whose text is kept before the token (a label like "MRN ").
 */
const RULES = [
  { type: 'SSN', re: /\b(?:SSN|social security(?: number)?)[:#\s]*\d{9}\b|\b\d{3}-\d{2}-\d{4}\b/gi },
  { type: 'EMAIL', re: /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g },
  { type: 'MRN', re: /\b((?:MRN|MR#|medical record(?: number| no\.?)?)[:#\s]*)([A-Z]{0,3}\d{5,10})\b/gi, keep: 1 },
  {
    type: 'DOB',
    re: /\b((?:DOB|D\.O\.B\.|date of birth|born(?: on)?|birthdate)[:\s]*)(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.? \d{1,2},? \d{4})/gi,
    keep: 1,
  },
  { type: 'DATE', re: /\b\d{1,2}\/\d{1,2}\/\d{4}\b/g },
  { type: 'PHONE', re: /(?:\+?1[-.\s]?)?(?:\(\d{3}\)\s?|\b\d{3}[-.\s])\d{3}[-.\s]\d{4}\b/g },
  {
    type: 'ADDRESS',
    re: new RegExp(
      `\\b\\d{1,5}\\s+(?:${CAP}\\s+){1,3}${STREET}\\.?(?:,?\\s+(?:Apt|Suite|Unit|#)\\.?\\s*\\w+)?(?:,\\s*${CAP}(?:\\s${CAP})?,?\\s+[A-Z]{2}(?:\\s+\\d{5}(?:-\\d{4})?)?)?`,
      'g',
    ),
  },
  {
    type: 'NAME',
    re: new RegExp(`\\b((?:Patient|Pt|Name|Guarantor|Insured)\\s*:\\s*)(${CAP}(?:\\s+${CAP}){1,2})`, 'g'),
    keep: 1,
  },
  { type: 'NAME', re: new RegExp(`\\b(?:Mr|Mrs|Ms|Miss|Mx)\\.?\\s+${CAP}(?:\\s+${CAP})?`, 'g') },
  {
    type: 'NAME',
    re: new RegExp(`\\b(${CAP})(\\s+[A-Z]\\.)?\\s+(${CAP})\\b`, 'g'),
    when: (m) => FIRST_NAMES.has(m[1].toLowerCase()),
  },
];

/**
 * @param {string} text
 * @returns {{ masked: string, verdict: 'allowed (masked)' | 'blocked', reason: string,
 *   detections: { type: string, count: number }[], total: number }}
 */
export function guard(text) {
  const counts = {};
  let masked = String(text ?? '');
  for (const rule of RULES) {
    masked = masked.replace(rule.re, (...args) => {
      const groups = args.slice(0, -2).filter((a) => typeof a !== 'object');
      const m = groups; // m[0] full match, m[1..] groups (strings or undefined)
      if (rule.when && !rule.when(m)) return m[0];
      counts[rule.type] = (counts[rule.type] ?? 0) + 1;
      const prefix = rule.keep ? m[rule.keep] ?? '' : '';
      return `${prefix}[${rule.type}]`;
    });
  }
  const detections = PHI_TYPES.filter((t) => counts[t]).map((type) => ({ type, count: counts[type] }));
  const total = detections.reduce((n, d) => n + d.count, 0);

  let verdict = 'allowed (masked)';
  let reason;
  if (counts.SSN) {
    verdict = 'blocked';
    reason = `Contains a Social Security number (${counts.SSN}). SSNs are never sent to a model, masked or not.`;
  } else if (total > DENSITY_THRESHOLD) {
    verdict = 'blocked';
    reason = `PHI density too high: ${total} identifiers in one message (limit ${DENSITY_THRESHOLD}). This looks like a record export, not a question.`;
  } else if (total === 0) {
    reason = 'No PHI detected. Text passes through unchanged.';
  } else {
    reason = `${total} identifier${total === 1 ? '' : 's'} replaced with typed tokens. Safe to send.`;
  }
  return { masked, verdict, reason, detections, total };
}
