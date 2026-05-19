import { test, expect } from '@playwright/test';
import { setupMockSupabase, MOCK_PROFILES, MOCK_TEMPLATES } from './helpers';

test.describe('Admin Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    // Start with admin logged in
    await setupMockSupabase(page, {
      currentUserType: 'admin',
    });
    await page.goto('/admin');
  });

  test('should load admin dashboard layout and user list table', async ({ page }) => {
    await expect(page.locator('span', { hasText: 'ADMIN PANEL' })).toBeVisible();
    await expect(page.locator('h1', { hasText: 'User Management' })).toBeVisible();

    // Verify presence of users in table
    await expect(page.locator('p', { hasText: 'Kokulan News' })).toBeVisible();
    await expect(page.locator('p', { hasText: 'Pro News' })).toBeVisible();
    await expect(page.locator('p', { hasText: 'Admin User' })).toBeVisible();
  });

  test('should support searching and filtering users by name', async ({ page }) => {
    const searchInput = page.locator('input[placeholder="Search by name or brand..."]');
    await searchInput.fill('Pro News');

    // Should only show "Pro News" and hide others
    await expect(page.locator('p', { hasText: 'Pro News' })).toBeVisible();
    await expect(page.locator('p', { hasText: 'Kokulan News' })).not.toBeVisible();
  });

  test('should allow toggling subscription tier between free and pro', async ({ page }) => {
    // Click on standard user subscription tier button (currently displays 'free')
    const freeTierBtn = page.locator('button', { hasText: 'free' }).first();
    await expect(freeTierBtn).toBeVisible();

    // Intercept subsequent GET query to reflect updated database profile tier
    const updatedProfiles = [
      { ...MOCK_PROFILES.standard, subscription_tier: 'pro' },
      MOCK_PROFILES.pro,
      MOCK_PROFILES.admin
    ];
    await setupMockSupabase(page, {
      currentUserType: 'admin',
      customProfile: MOCK_PROFILES.admin,
      customCards: [],
      // Return updated profile list
    });
    
    await page.route('**/rest/v1/profiles**', async (route) => {
      const method = route.request().method();
      if (method === 'GET' && !route.request().url().includes('eq.id')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(updatedProfiles),
        });
      }
      if (method === 'POST' || method === 'PATCH' || method === 'PUT') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
      }
      return route.continue();
    });

    await freeTierBtn.click();

    // Button text should now update to 'pro'
    await expect(page.locator('button', { hasText: 'pro' }).first()).toBeVisible();
  });

  test('should allow suspending and activating users', async ({ page }) => {
    // Click on suspend icon (UserX) for standard user
    const standardRow = page.locator('tr', { hasText: 'Kokulan News' });
    const suspendBtn = standardRow.locator('button[title="Suspend User"]');
    await expect(suspendBtn).toBeVisible();

    // Intercept subsequent GET to show suspended state
    const updatedProfiles = [
      { ...MOCK_PROFILES.standard, account_status: 'suspended' },
      MOCK_PROFILES.pro,
      MOCK_PROFILES.admin
    ];
    await page.route('**/rest/v1/profiles**', async (route) => {
      const method = route.request().method();
      if (method === 'GET' && !route.request().url().includes('eq.id')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(updatedProfiles),
        });
      }
      if (method === 'POST' || method === 'PATCH' || method === 'PUT') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
      }
      return route.continue();
    });

    await suspendBtn.click();

    // Row status text should show Suspended
    await expect(standardRow.locator('span', { hasText: 'suspended' })).toBeVisible();
  });

  test('should switch tabs to Template Management and display dynamic templates', async ({ page }) => {
    // Click Manage Templates tab
    await page.click('button:has-text("Manage Templates")');

    // Headers should update
    await expect(page.locator('h1', { hasText: 'Saved Templates' })).toBeVisible();

    // Verify mock templates are listed
    await expect(page.locator('h3', { hasText: 'Tamil Classic Dark' })).toBeVisible();
    await expect(page.locator('a:has-text("Edit Layout")')).toBeVisible();
  });
});
