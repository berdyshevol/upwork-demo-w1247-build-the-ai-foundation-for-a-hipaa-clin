'use server';

import { revalidatePath } from 'next/cache';
import { getImprovementRun, getSkill } from '@/data/skills';
import { FEEDBACK_MAX_CHARS, readState, writeSkillsState } from '@/lib/store';
import { guard } from '@/plugin/hooks/lib/phi.mjs';

export async function submitFeedback(form: FormData) {
  const slug = String(form.get('slug') ?? '');
  // Feedback is free text too: mask it before it is stored, so a pasted name never lands in the cookie.
  const raw = String(form.get('text') ?? '').trim();
  if (!getSkill(slug) || !raw) return;
  const text = guard(raw.slice(0, FEEDBACK_MAX_CHARS)).masked;
  const state = await readState();
  await writeSkillsState([{ skillSlug: slug, text, ts: new Date().toISOString() }, ...state.feedback], state.published);
  revalidatePath(`/skills/${slug}`);
}

export async function publishRun(form: FormData) {
  const slug = String(form.get('slug') ?? '');
  if (!getImprovementRun(slug)) return;
  const state = await readState();
  if (!state.published.includes(slug)) {
    await writeSkillsState(state.feedback, [...state.published, slug]);
  }
  revalidatePath('/skills');
  revalidatePath(`/skills/${slug}`);
}
