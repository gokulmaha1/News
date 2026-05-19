import { test, expect } from '@playwright/test';
import { setupMockSupabase } from './helpers';

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    // Set up mock database/auth state
    await setupMockSupabase(page, { currentUserType: 'null' });
    await page.goto('/');
  });

  test('should load with correct title and branding logo', async ({ page }) => {
    // Check main header title text
    const heading = page.locator('h1');
    await expect(heading).toContainText('Create Professional');
    await expect(heading).toContainText('News Cards in Seconds');

    // Check brand logo presence
    const logo = page.locator('nav img');
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('alt', 'newzroom');
  });

  test('should render features section', async ({ page }) => {
    const featuresSection = page.locator('section').nth(1);
    await expect(featuresSection).toContainText('Professional Templates');
    await expect(featuresSection).toContainText('Instant Export');
    await expect(featuresSection).toContainText('Dynamic Fonts');
    await expect(featuresSection).toContainText('Cloud Storage');
  });

  test('should render pricing plans correctly', async ({ page }) => {
    const pricingHeading = page.locator('h2', { hasText: 'Choose Your Plan' });
    await expect(pricingHeading).toBeVisible();

    // Check presence of plans
    await expect(page.locator('h3', { hasText: 'Free' })).toBeVisible();
    await expect(page.locator('h3', { hasText: 'Pro' }).last()).toBeVisible();
  });

  test('should navigate to auth page when clicking Hero CTA', async ({ page }) => {
    const ctaButton = page.locator('a', { hasText: 'Start Creating Now' });
    await expect(ctaButton).toBeVisible();
    await ctaButton.click();
    await expect(page).toHaveURL(/\/auth/);
  });

  test('should navigate to explore page from navbar', async ({ page }) => {
    const exploreLink = page.locator('nav a', { hasText: 'Explore' });
    await expect(exploreLink).toBeVisible();
    await exploreLink.click();
    await expect(page).toHaveURL(/\/explore/);
  });
});
