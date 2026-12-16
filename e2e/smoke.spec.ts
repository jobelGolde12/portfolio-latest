import { test, expect } from '@playwright/test';

test.describe('Portfolio smoke tests', () => {
  test('homepage renders the hero without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Jobel');
    await expect(page.getByText('Sorsogon, Philippines', { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('project cards render with corrected info and actions', async ({ page }) => {
    await page.goto('/');

    const section = page.locator('#projects');
    // 8 project rows + the Themes row at the bottom of the section.
    await expect(section.getByRole('heading', { level: 3 })).toHaveCount(9);

    // Smart Preach is the topmost card and has an exact description.
    await expect(
      section.getByRole('heading', { level: 3, name: 'Smart Preach' }),
    ).toBeVisible();
    await expect(
      section.getByText(
        'Instant Bible verse search and display for live church preaching. Pastors type a keyword or reference — the verse appears immediately, presentation-ready for the congregation.',
      ),
    ).toBeVisible();

    // Corrected positioning
    // Suitora — temporarily hidden; restore alongside its data entry in
    // data/projects.ts.
    // await expect(
    //   section.getByText('Know if it suits you before you buy.'),
    // ).toBeVisible();
    await expect(section.getByText(/decision & action clarity tool/i)).toBeVisible();

    // CTAs: seven View website links, one repo-primary card, one repo-secondary link
    await expect(section.getByRole('link', { name: 'View website' })).toHaveCount(7);
    await expect(section.getByRole('link', { name: 'View source' })).toHaveCount(1);
    await expect(section.getByRole('link', { name: 'Source ↗' })).toHaveCount(1);

    // The first View website link is Smart Preach and points at smartpreach.vercel.app
    const smartPreachLiveDemo = section
      .locator('article')
      .first()
      .getByRole('link', { name: 'View website' });
    await expect(smartPreachLiveDemo).toHaveAttribute(
      'href',
      'https://smartpreach.vercel.app/',
    );

    // Embeddable projects render their deployed site in-place (live-first,
    // mounted when scrolled near). Non-embeddable ones keep plain imagery.
    await page.locator('#projects article').nth(0).scrollIntoViewIfNeeded();
    await expect(
      section.locator('iframe[title="Smart Preach — live site"]'),
    ).toBeAttached({ timeout: 10_000 });
    await page.locator('#projects article').nth(1).scrollIntoViewIfNeeded();
    await expect(
      section.locator('iframe[title="TrailMates — live site"]'),
    ).toBeAttached({ timeout: 10_000 });
    await page.locator('#projects article').nth(2).scrollIntoViewIfNeeded();
    await expect(
      section.locator('iframe[title="TaskMind — live site"]'),
    ).toBeAttached({ timeout: 10_000 });
    await page.locator('#projects article').nth(3).scrollIntoViewIfNeeded();
    await expect(
      section.locator('iframe[title="Convert — live site"]'),
    ).toBeAttached({ timeout: 10_000 });
    await page.locator('#projects article').nth(6).scrollIntoViewIfNeeded();
    await expect(
      section.locator('iframe[title="Records Management System — live site"]'),
    ).toBeAttached({ timeout: 10_000 });
    await page.locator('#projects article').nth(7).scrollIntoViewIfNeeded();
    await expect(
      section.locator('iframe[title="Northloop — live site"]'),
    ).toBeAttached({ timeout: 10_000 });
    // Non-embeddable projects show image fallback
    await expect(
      section.getByRole('img', { name: 'Dugtong — preview of the application' }),
    ).toBeAttached();
  });

  test('blog listing and post pages render', async ({ page }) => {
    await page.goto('/blog');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blog');
    await expect(
      page.getByRole('link', { name: /Building a Filipino Profanity Detection API/ }),
    ).toBeVisible();

    await page
      .getByRole('link', { name: /Building a Filipino Profanity Detection API/ })
      .click();
    // Dev mode compiles the post route on first request — give it time.
    await page.waitForURL('**/blog/filipino-profanity-detection-api', {
      timeout: 20_000,
    });
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Filipino Profanity Detection API',
      { timeout: 15_000 },
    );
    await expect(
      page.getByText('Why not just use a generic profanity list?'),
    ).toBeVisible();
  });

  test('mobile viewport: menu button opens the navigation dialog', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const menuButton = page.getByRole('button', { name: /Open navigation menu/ });
    await expect(menuButton).toBeVisible();

    await menuButton.click();
    await expect(
      page.getByRole('dialog', { name: 'Navigation menu' }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(
      page.getByRole('dialog', { name: 'Navigation menu' }),
    ).toBeHidden();
  });
});
