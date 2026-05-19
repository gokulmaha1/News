import { test, expect } from '@playwright/test';
import { setupMockSupabase, MOCK_PROFILES } from './helpers';

test.describe('Branding Onboarding Wizard', () => {
  test.beforeEach(async ({ page }) => {
    // Start with a user profile that hasn't completed the wizard
    await setupMockSupabase(page, {
      currentUserType: 'new',
    });
  });

  test('should redirect standard user to wizard if not completed', async ({ page }) => {
    await page.goto('/dashboard');
    // Dashboard should detect wizard not completed and redirect
    await expect(page).toHaveURL(/\/wizard/);
  });

  test('should guide user through steps and update profile successfully', async ({ page }) => {
    await page.goto('/wizard');

    // --- STEP 1: Brand Identity ---
    await expect(page.locator('h1')).toContainText('Brand Identity');
    
    // Check that Next button is disabled initially
    const nextButton = page.locator('button', { hasText: 'Next Step' });
    await expect(nextButton).toBeDisabled();

    // Fill in brand name
    await page.fill('input[placeholder="e.g. newzroom"]', 'Newzroom Tamil');
    await expect(nextButton).toBeEnabled();

    // Move to Step 2
    await nextButton.click();

    // --- STEP 2: Visual Assets ---
    await expect(page.locator('h1')).toContainText('Visual Assets');
    
    // Select Logo text is visible
    await expect(page.locator('span', { hasText: 'Select Logo' })).toBeVisible();

    // Move to Step 3 (logo upload is optional, so we can just click Next Step)
    await nextButton.click();

    // --- STEP 3: Regional Settings ---
    await expect(page.locator('h1')).toContainText('Regional Settings');
    
    // Select Singapore timezone
    const timezoneBtn = page.locator('button', { hasText: 'Singapore' });
    await expect(timezoneBtn).toBeVisible();
    await timezoneBtn.click();

    // Complete setup
    const completeBtn = page.locator('button', { hasText: 'Complete Setup' });
    await expect(completeBtn).toBeVisible();
    
    // We expect the click to patch the profiles table and redirect to dashboard
    await completeBtn.click();
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
