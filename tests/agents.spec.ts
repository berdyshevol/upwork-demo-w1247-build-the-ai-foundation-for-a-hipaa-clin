import { test, expect } from '@playwright/test';

test('AC4: /agents shows the cron schedule and at least 3 run logs with guard event counts', async ({ page }) => {
  await page.goto('/agents');
  await expect(page.getByRole('heading', { name: /Morning appointments summary/ })).toBeVisible();
  await expect(page.getByTestId('cron')).toHaveText('45 11 * * 1-5');
  const runs = page.getByTestId('run-row');
  expect(await runs.count()).toBeGreaterThanOrEqual(3);
  for (let i = 0; i < 3; i++) {
    await expect(runs.nth(i).getByTestId('guard-events')).toContainText(/\d+ masked · \d+ blocked/);
  }
  await runs.nth(0).getByText('View output').click();
  await expect(runs.nth(0).getByTestId('run-output')).toBeVisible();
  await expect(runs.nth(0).getByTestId('run-output')).toContainText('[NAME]');
});
