import { test, expect } from '@playwright/test';
import { setupMockSupabase, MOCK_PROFILES } from './helpers';

test.describe('Account Settings Page', () => {
  test.beforeEach(async ({ page }) => {
    // Start with standard logged in user
    await setupMockSupabase(page, {
      currentUserType: 'standard',
    });
    await page.goto('/settings');
  });

  test('should load profile information correctly by default', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Account Settings');
    await expect(page.locator('h2', { hasText: 'Profile Information' })).toBeVisible();

    // Check pre-populated name
    const nameInput = page.locator('input[placeholder="Enter your name"]');
    await expect(nameInput).toHaveValue('Kokulan News');

    // Check pre-populated disabled email
    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toHaveValue('journalist@newzroom.in');
    await expect(emailInput).toBeDisabled();
  });

  test('should update profile name and trigger successful alert prompt', async ({ page }) => {
    // Setup dialog alert listener
    page.on('dialog', async (dialog) => {
      expect(dialog.message()).toContain('Settings updated successfully!');
      await dialog.accept();
    });

    const nameInput = page.locator('input[placeholder="Enter your name"]');
    await nameInput.fill('Kokulan Updated News');

    const saveBtn = page.locator('button:has-text("Save Changes")');
    await saveBtn.click();

    await expect(nameInput).toHaveValue('Kokulan Updated News');
  });

  test('should switch tabs to Social Connections and display channel states', async ({ page }) => {
    // Click Social Connections tab
    const socialTab = page.locator('button:has-text("Social Connections")');
    await socialTab.click();

    // Verify social section loads
    await expect(page.locator('h2', { hasText: 'Social Connections' })).toBeVisible();
    await expect(page.locator('p', { hasText: 'Connect your social accounts' })).toBeVisible();

    // Verify connection status displays
    // Standard user has no connections connected by default
    await expect(page.locator('div:has-text("Facebook") >> text=Not Connected').first()).toBeVisible();
    await expect(page.locator('div:has-text("Instagram") >> text=Not Connected').first()).toBeVisible();
  });

  test('should complete oauth connection workflow via popup modal', async ({ page }) => {
    // Intercept social auth service endpoints if needed
    await page.route('**/api/social/login**', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });

    // Go to social tab
    await page.click('button:has-text("Social Connections")');

    // Click Connect on Facebook
    const facebookRow = page.locator('div.group', { hasText: 'Facebook' });
    const connectBtn = facebookRow.locator('button', { hasText: 'Connect' });
    await connectBtn.click();

    // Verification modal should pop up
    await expect(page.locator('h3', { hasText: 'Login to Facebook' })).toBeVisible();

    // Click authorize inside modal
    const authorizeBtn = page.locator('button', { hasText: 'Login and Authorize' });
    await authorizeBtn.click();

    // Verification loaders and success indicators should load
    await expect(page.locator('h3', { hasText: 'Verifying Credentials' })).toBeVisible();
    await expect(page.locator('h3', { hasText: 'Connection Successful' })).toBeVisible();

    // Modal should close and Facebook row state should change to Connected/Active
    await expect(page.locator('h3', { hasText: 'Connection Successful' })).not.toBeVisible();
    await expect(facebookRow.locator('button')).toHaveText(/Active/);
  });
});
