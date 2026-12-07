import { test, expect, type Page } from '@playwright/test';

async function signIn(page: Page, account = 'reviewer@demo.invalid') {
  await expect(page.getByRole('button', { name: 'Open workspace' })).toBeVisible();
  await page.getByLabel('Demo account').fill(account);
  await page.getByLabel('Demo passcode').fill('demo123');
  await page.getByRole('button', { name: 'Open workspace' }).click();
}

test('protected deep link, filter return, page correction and sign out', async ({ page }) => {
  await page.goto('/customers?status=active&sort=name_asc&page=99');
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page);
  await expect(page.getByRole('rowheader', { name: 'Avery Stone' })).toBeVisible();
  await expect(page).toHaveURL(/\/customers\?status=active&sort=name_asc$/);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
  const listUrl = page.url();
  await page.getByRole('link', { name: 'Avery Stone' }).click();
  await expect(page.getByRole('heading', { name: 'Avery Stone' })).toBeVisible();
  await page.reload();
  await page.getByRole('link', { name: '← Customer directory' }).click();
  await expect(page).toHaveURL(listUrl);
  await expect(page.getByLabel('Status')).toHaveValue('active');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.goto('/customers');
  await expect(page).toHaveURL(/\/login$/);
});

test('review confirmation, failure recovery and dashboard invalidation', async ({
  page
}, testInfo) => {
  await page.goto('/overview');
  await signIn(page);
  const pending = page.getByRole('link', { name: /Pending reviews/ });
  await expect(pending.locator('strong')).toHaveText('3');
  await page.screenshot({ path: testInfo.outputPath('overview.png'), fullPage: true });
  await pending.click();
  await page.getByRole('checkbox', { name: 'Simulate decision failure' }).check();
  await page.getByRole('button', { name: 'Approve R-1001', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm decision', exact: true }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Approve R-1001', exact: true })).toBeEnabled();
  await page.getByRole('checkbox', { name: 'Simulate decision failure' }).uncheck();
  await page.getByRole('button', { name: 'Confirm decision', exact: true }).click();
  await expect(page.getByText('R-1001 updated to approved.')).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Overview' })
    .click();
  await expect(pending.locator('strong')).toHaveText('2');
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
});

test('operator is denied review access and unknown routes show 404', async ({ page }) => {
  await page.goto('/reviews');
  await signIn(page, 'operator@demo.invalid');
  await expect(page.getByRole('heading', { name: 'Reviewer access required.' })).toBeVisible();
  await page.goto('/does-not-exist');
  await expect(page.getByText('404 / No matching page')).toBeVisible();
  await page.getByRole('link', { name: 'Go to overview' }).click();
  await expect(page.getByRole('heading', { name: 'A calmer view of operations.' })).toBeVisible();
});
test('customer history restores corrected pages, empty filters and defaults', async ({ page }) => {
  await page.goto('/customers?sort=name_asc&page=99');
  await signIn(page);
  const history = page.getByRole('navigation', { name: 'Query history' });
  const link = history.getByRole('link', { name: 'Customers' });
  const primary = page.getByRole('navigation', { name: 'Primary' });
  const overview = primary.getByRole('link', { name: 'Overview' });
  await expect(link).toHaveAttribute('href', '/customers?sort=name_asc&page=2');
  await overview.click();
  await page.reload();
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Sort')).toHaveValue('name_asc');
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await page.getByRole('searchbox').fill('missing');
  await expect(page.getByText('No customers found')).toBeVisible();
  await overview.click();
  await link.click();
  await expect(page.getByRole('searchbox')).toHaveValue('missing');
  await expect(page.getByText('No customers found')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(link).toHaveAttribute('href', '/customers');
  await overview.click();
  await link.click();
  await expect(page.getByLabel('Sort')).toHaveValue('joined_oldest');
  await expect(page.getByRole('rowheader', { name: 'Avery Stone' })).toBeVisible();
  await history.getByRole('button', { name: 'Close Customers' }).click();
  await expect(history).toHaveCount(0);
  await expect(page).toHaveURL(/\/customers$/);
  await overview.click();
  await primary.getByRole('link', { name: 'Customers' }).click();
  await overview.click();
  await history.getByRole('button', { name: 'Clear history' }).click();
  await expect(history).toHaveCount(0);
  await expect(page).toHaveURL(/\/overview$/);
  await primary.getByRole('link', { name: 'Customers' }).click();
  await page.locator('.language-control select').selectOption('zh-TW');
  await expect(
    page.getByRole('navigation', { name: '查詢紀錄' }).getByRole('link', { name: '客戶' })
  ).toHaveAttribute('aria-current', 'page');
  await page.locator('.language-control select').selectOption('en');
  await overview.click();
  await expect(link).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(
    await page.evaluate(() =>
      Object.keys(sessionStorage).filter((key) => key.startsWith('operations-customer-history:'))
    )
  ).toEqual([]);
  await signIn(page);
  await expect(page).toHaveURL(/\/overview$/);
  await expect(history).toHaveCount(0);
});
test('activity and customer tabs retain independent destinations after refresh', async ({
  page
}) => {
  await page.goto('/activities?sort=oldest&page=2');
  await signIn(page);
  const history = page.getByRole('navigation', { name: 'Query history' });
  const primary = page.getByRole('navigation', { name: 'Primary' });
  const activity = history.getByRole('link', { name: 'Activity' });
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await primary.getByRole('link', { name: 'Customers' }).click();
  await page.getByLabel('Status').selectOption('restricted');
  const customer = history.getByRole('link', { name: 'Customers' });
  await expect(customer).toHaveAttribute('href', '/customers?status=restricted');
  await primary.getByRole('link', { name: 'Overview' }).click();
  await page.reload();
  await expect(history.getByRole('link')).toHaveText(['Activity', 'Customers']);
  await activity.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(page.getByLabel('Sort')).toHaveValue('oldest');
  await page.getByLabel('Type').selectOption('transfer');
  await page.getByLabel('Status').selectOption('pending');
  await expect(activity).toHaveAttribute(
    'href',
    '/activities?kind=transfer&status=pending&sort=oldest'
  );
  await page.getByRole('link', { name: 'A-0002' }).click();
  await activity.click();
  await expect(page.getByRole('rowheader', { name: 'A-0002' })).toBeVisible();
  await history.getByRole('button', { name: 'Close Activity' }).click();
  await expect(activity).toHaveCount(0);
  await expect(page.getByLabel('Type')).toHaveValue('transfer');
  await customer.click();
  await expect(page.getByLabel('Status')).toHaveValue('restricted');
  await primary.getByRole('link', { name: 'Activity' }).click();
  await expect(activity).toBeVisible();
  await history.getByRole('button', { name: 'Clear history' }).click();
  await expect(history).toHaveCount(0);
});
