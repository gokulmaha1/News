import { test, expect } from '@playwright/test';
import { setupMockSupabase, MOCK_PROFILES } from './helpers';

test.describe('Subscription Management Page', () => {
  test.beforeEach(async ({ page }) => {
    // Start with standard user on free tier
    await setupMockSupabase(page, {
      currentUserType: 'standard',
    });
    await page.goto('/subscription');
  });

  test('should display available plans and current active free starter tier', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Manage Subscription');

    // Free Starter should show Active Plan badge
    const freePlanCard = page.locator('div border').first(); // Actually the first border container is Free Starter
    await expect(page.locator('div:has-text("Free Starter") >> text=Active Plan').first()).toBeVisible();

    // Verify upgrade button exists and is active for Pro Broadcaster
    const upgradeBtn = page.locator('button:has-text("Upgrade to Pro")');
    await expect(upgradeBtn).toBeEnabled();
  });

  test('should trigger payment simulation and upgrade to pro tier successfully', async ({ page }) => {
    // Set up dialog handler for successful upgrade alert
    page.on('dialog', async (dialog) => {
      expect(dialog.message()).toContain('Successfully upgraded to PRO!');
      await dialog.accept();
    });

    // Mock subsequent profile fetching after patching the tier
    await setupMockSupabase(page, {
      currentUserType: 'pro', // Profile database updates to pro
    });

    const upgradeBtn = page.locator('button:has-text("Upgrade to Pro")');
    await upgradeBtn.click();

    // Loader should be active during timeout
    const loader = page.locator('svg.animate-spin');
    await expect(loader).toBeVisible();

    // After payment timeout resolves, it should show Plan Active on the button
    const activeBtn = page.locator('button:has-text("Plan Active")');
    await expect(activeBtn).toBeVisible();
    await expect(activeBtn).toBeDisabled();

    // Pro plan card should now display Active Plan badge
    await expect(page.locator('div:has-text("Pro Broadcaster") >> text=Active Plan').first()).toBeVisible();
  });

  test('should display billing history ledger', async ({ page }) => {
    await expect(page.locator('h3', { hasText: 'Billing History' })).toBeVisible();
    await expect(page.locator('td', { hasText: 'Free Starter' })).toBeVisible();
    await expect(page.locator('span', { hasText: 'Success' })).toBeVisible();
  });
});
