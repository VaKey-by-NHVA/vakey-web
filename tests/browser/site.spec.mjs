import { test, expect } from '@playwright/test';

test('visitors can complete and restart the project tour', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Take a tour' }).click();
  for (const title of ['Welcome to VaKey', 'Try the preview', 'Made for your words', 'Get started', 'Ready to download?']) {
    await expect(page.locator('.driver-popover-title')).toHaveText(title);
    await page.locator('.driver-popover-next-btn').click();
  }
  await expect(page.locator('.driver-popover')).toHaveCount(0);
  await page.getByRole('button', { name: 'Take a tour' }).click();
  await expect(page.locator('.driver-popover-title')).toHaveText('Welcome to VaKey');
  await page.keyboard.press('Escape');
  await expect(page.locator('.driver-popover')).toHaveCount(0);
});

test('prerendered pages remain readable and navigable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of ['/', '/about', '/contact', '/privacy']) {
    await page.goto(`http://127.0.0.1:4173${path}`);
    await expect(page.locator('h1')).toBeVisible();
    expect((await page.locator('main').innerText()).length).toBeGreaterThan(500);
    await expect(page.getByRole('link', { name: 'Download for Windows', exact: true }).first()).toHaveAttribute('href', /\/api\/download$/);
  }
  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await context.close();
});

test('hydration preserves preview, mobile menu, downloads, and reduced motion', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/');
  await page.getByRole('button', { name: 'English', exact: true }).click();
  try {
    await expect(page.getByRole('textbox')).toHaveValue('Hello, world!');
  } catch (error) {
    const state = await page.evaluate(() => ({scripts: [...document.scripts].map(s => s.src), keys: Object.keys(document.querySelector('.language-tabs button')), pressed: document.querySelectorAll('.language-tabs button')[1].getAttribute('aria-pressed'), resources: performance.getEntriesByType('resource').map(r => ({name:r.name, size:r.transferSize}))}));
    throw new Error(`${error.message}\nBrowser errors: ${JSON.stringify(errors)}\nState: ${JSON.stringify(state)}`);
  }
  await page.getByRole('textbox').fill('Xin chào VaKey');
  await expect(page.getByRole('textbox')).toHaveValue('Xin chào VaKey');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Why VaKey', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => page.locator('.feature-card').evaluateAll(elements => elements.every(element => getComputedStyle(element).opacity === '1' && !element.style.transform))).toBe(true);
  for (const path of ['/', '/about', '/contact', '/privacy']) {
    await page.goto(path);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${path} at ${width}px`).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});
