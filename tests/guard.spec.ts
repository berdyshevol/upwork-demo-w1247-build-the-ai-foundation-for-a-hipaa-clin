import { test, expect } from '@playwright/test';

const NOTE = 'John Smith, DOB 04/12/1968, MRN 00483921, (434) 555-0192';
const SSN_NOTE = 'Pt: Maria Lopez, SSN 123-45-6789, self-pay estimate';

test('AC1: guard masks name/DOB/MRN/phone with typed tokens and blocks text with an SSN', async ({ page }) => {
  await page.goto('/guard');
  await expect(page.getByText(/synthetic/i).first()).toBeVisible();

  await page.getByLabel('Text to check').fill(NOTE);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByTestId('masked-output')).toHaveText('[NAME], DOB [DOB], MRN [MRN], [PHONE]');
  await expect(page.getByTestId('verdict')).toHaveText('allowed (masked)');

  await page.getByLabel('Text to check').fill(SSN_NOTE);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByTestId('verdict')).toHaveText('blocked');
  await expect(page.getByTestId('reason')).toContainText(/social security/i);
});

test('AC1 edge: a message with too many identifiers is blocked for PHI density; plain text passes unchanged', async ({ page }) => {
  await page.goto('/guard');
  const dump =
    'Patient: Rosa Delgado DOB 06/02/1971 MRN 00511870 call (434) 555-0101 or 434-555-0102, email r.delgado@example.com, 9 Elm St, Charlottesville, VA 22903';
  await page.getByLabel('Text to check').fill(dump);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByTestId('verdict')).toHaveText('blocked');
  await expect(page.getByTestId('reason')).toContainText(/density/i);

  await page.getByLabel('Text to check').fill('Knee MRI prior auth, CPT 73721, follow up next week.');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByTestId('verdict')).toHaveText('allowed (masked)');
  await expect(page.getByTestId('masked-output')).toHaveText('Knee MRI prior auth, CPT 73721, follow up next week.');
});

test('AC2: audit trail lists each check with PHI types and counts, holds no raw text, survives reload', async ({ page, context }) => {
  await page.goto('/guard');
  await page.getByLabel('Text to check').fill(NOTE);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByTestId('verdict')).toHaveText('allowed (masked)');
  await page.getByLabel('Text to check').fill(SSN_NOTE);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByTestId('verdict')).toHaveText('blocked');

  const entries = page.getByTestId('audit-entry');
  await expect(entries).toHaveCount(2);

  await page.reload();
  const trail = page.getByTestId('audit-trail');
  await expect(trail.getByTestId('audit-entry')).toHaveCount(2);
  // newest first
  await expect(trail.getByTestId('audit-entry').nth(0)).toContainText('blocked');
  await expect(trail.getByTestId('audit-entry').nth(0)).toContainText('SSN ×1');
  await expect(trail.getByTestId('audit-entry').nth(1)).toContainText('allowed (masked)');
  for (const t of ['NAME ×1', 'DOB ×1', 'MRN ×1', 'PHONE ×1']) {
    await expect(trail.getByTestId('audit-entry').nth(1)).toContainText(t);
  }
  const trailText = await trail.innerText();
  for (const raw of ['John', 'Smith', '04/12/1968', '00483921', '555-0192', 'Maria', '123-45-6789']) {
    expect(trailText).not.toContain(raw);
  }
  // Nor in the cookie that stores it.
  const cookies = await context.cookies();
  const all = decodeURIComponent(cookies.map((c) => c.value).join(' '));
  for (const raw of ['John', 'Smith', '00483921', '123-45-6789']) expect(all).not.toContain(raw);
});
