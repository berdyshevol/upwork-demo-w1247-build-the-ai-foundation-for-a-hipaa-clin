import { test, expect } from '@playwright/test';

test('FR1: catalog lists skills from Front Desk, Billing and Clinical and filters by department', async ({ page }) => {
  await page.goto('/skills');
  const rows = page.getByTestId('skill-row');
  await expect(rows.first()).toBeVisible();
  for (const d of ['Front Desk', 'Billing', 'Clinical']) {
    await expect(page.getByTestId('skill-row').filter({ hasText: d }).first()).toBeVisible();
  }
  const prior = rows.filter({ hasText: 'Prior-auth letter drafter' });
  await expect(prior).toContainText('v1.2');
  await expect(prior).toContainText('2026-11-18');

  await page.getByRole('link', { name: 'Clinical', exact: true }).click();
  await expect(page).toHaveURL(/dept=Clinical/);
  await expect(page.getByTestId('skill-row').first()).toBeVisible();
  const n = await page.getByTestId('skill-row').count();
  for (let i = 0; i < n; i++) await expect(page.getByTestId('skill-row').nth(i)).toContainText('Clinical');
  await expect(page.getByTestId('skill-row').filter({ hasText: 'Prior-auth' })).toHaveCount(0);
});

test('AC3: prior-auth skill shows history and evals; feedback becomes a proposed change; loop shows v1.2 → v1.3 with all evals passing', async ({ page }) => {
  await page.goto('/skills');
  await page.getByRole('link', { name: 'Prior-auth letter drafter' }).click();
  await expect(page).toHaveURL(/\/skills\/prior-auth-letter$/);
  await expect(page.getByTestId('current-version')).toHaveText('v1.2');

  const history = page.getByTestId('history');
  await expect(history.getByRole('row')).toHaveCount(4); // header + 3 versions
  await expect(history).toContainText('v1.1');
  await expect(history).toContainText('Clinical');
  const evals = page.getByTestId('eval-scores');
  await expect(evals).toContainText('v1.2');
  await expect(evals).toContainText('4/5');

  await page.getByLabel('Your feedback').fill('include CPT code in subject line');
  await page.getByRole('button', { name: 'Submit feedback' }).click();
  const proposed = page.getByTestId('proposed-change');
  await expect(proposed.filter({ hasText: 'include CPT code in subject line' })).toBeVisible();
  await expect(proposed.filter({ hasText: 'include CPT code in subject line' })).toContainText(/proposed/i);

  // survives reload (cookie, not server memory)
  await page.reload();
  await expect(page.getByTestId('proposed-change').filter({ hasText: 'include CPT code in subject line' })).toBeVisible();

  const loop = page.getByTestId('improvement-loop');
  await expect(loop).toContainText('v1.2 → v1.3');
  await expect(loop.getByTestId('diff')).toContainText('Prior authorization request: CPT');
  const cases = loop.getByTestId('eval-case');
  await expect(cases).toHaveCount(5);
  for (let i = 0; i < 5; i++) await expect(cases.nth(i)).toContainText('pass');
  await expect(loop).toContainText('5/5 passing');
});

test('AC3 edge: publishing v1.3 bumps the version for all departments; empty feedback is rejected', async ({ page }) => {
  await page.goto('/skills/prior-auth-letter');
  await page.getByRole('button', { name: 'Submit feedback' }).click();
  await expect(page.getByTestId('proposed-change')).toHaveCount(0);

  await page.getByRole('button', { name: /Publish v1\.3/ }).click();
  await expect(page.getByTestId('current-version')).toHaveText('v1.3');
  await expect(page.getByTestId('history')).toContainText('v1.3');
  await page.goto('/skills');
  await expect(page.getByTestId('skill-row').filter({ hasText: 'Prior-auth letter drafter' })).toContainText('v1.3');
});
