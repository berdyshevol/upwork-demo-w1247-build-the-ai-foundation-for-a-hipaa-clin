export type PhiType = 'SSN' | 'EMAIL' | 'MRN' | 'DOB' | 'DATE' | 'PHONE' | 'ADDRESS' | 'NAME';
export type Verdict = 'allowed (masked)' | 'blocked';
export interface Detection { type: PhiType; count: number }
export interface GuardResult {
  masked: string;
  verdict: Verdict;
  reason: string;
  detections: Detection[];
  total: number;
}
export const PHI_TYPES: PhiType[];
export const DENSITY_THRESHOLD: number;
export function guard(text: string): GuardResult;
