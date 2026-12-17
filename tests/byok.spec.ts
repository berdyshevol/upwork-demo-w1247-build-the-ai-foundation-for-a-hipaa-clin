import { test, expect } from '@playwright/test';

const HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';

test('BYOK gate: with no key and no shared fallback, "Try this skill" shows the Settings hint (guard still runs)', async ({ page }) => {
  await page.goto('/skills/prior-auth-letter');
  await page.getByRole('button', { name: 'Run skill' }).click();
  await expect(page.getByTestId('skill-guard')).toContainText('allowed (masked)');
  await expect(page.getByTestId('ai-hint')).toContainText(HINT);
});

test('BYOK happy path: settings persist a key; the skill runs on the masked note and a blocked note never reaches the model', async ({ page }) => {
  await page.goto('/settings');
  await page.getByLabel('Provider').selectOption('anthropic');
  await expect(page.getByText('Anthropic API key')).toBeVisible();
  await page.getByLabel('Provider').selectOption('openai');
  await expect(page.getByText('OpenAI API key')).toBeVisible();
  await expect(page.getByLabel('Model')).toHaveValue('gpt-4o-mini');
  await page.getByLabel('OpenAI API key').fill('sk-test-not-real');
  await page.getByRole('button', { name: 'Save' }).click();
  const saved = await page.evaluate(() => localStorage.getItem('byok'));
  expect(JSON.parse(saved!)).toEqual({ provider: 'openai', apiKey: 'sk-test-not-real', model: 'gpt-4o-mini' });
  await page.getByRole('button', { name: 'Clear' }).click();
  expect(await page.evaluate(() => localStorage.getItem('byok'))).toBeNull();

  // Mock provider: deterministic output, no network.
  await page.evaluate(() =>
    localStorage.setItem('byok', JSON.stringify({ provider: 'mock', apiKey: 'test', model: 'mock' })),
  );
  await page.goto('/skills/prior-auth-letter');
  await page.getByLabel('Case note').fill('John Smith, DOB 04/12/1968. Knee MRI, CPT 73721, ICD-10 M23.211, 12 weeks PT failed.');
  await page.getByRole('button', { name: 'Run skill' }).click();
  const out = page.getByTestId('ai-output');
  await expect(out).toContainText('[mock] Prior-auth letter drafter v1.2');
  await expect(out).toContainText('[NAME]');
  await expect(out).not.toContainText('John Smith');

  await page.getByLabel('Case note').fill('Patient SSN 123-45-6789 needs a letter');
  await page.getByRole('button', { name: 'Run skill' }).click();
  await expect(page.getByTestId('skill-guard')).toContainText('blocked');
  await expect(page.getByTestId('ai-output')).toHaveCount(0);
});
