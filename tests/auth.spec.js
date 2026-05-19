import { test, expect } from '@playwright/test';
import { setupMockSupabase } from './helpers';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Start logged out
    await setupMockSupabase(page, { currentUserType: 'null' });
    await page.goto('/auth');
  });

  test('should load auth page with standard login form', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Welcome Back');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toHaveText(/Login/);
  });

  test('should display error message on invalid credentials', async ({ page }) => {
    await page.fill('input[type="email"]', 'error@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');

    const errorMessage = page.locator('div.bg-red-500\\/10');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('Invalid login credentials');
  });

  test('should login successfully and redirect to dashboard with valid credentials', async ({ page }) => {
    // Intercept subsequent API calls for profile query to simulate standard logged in profile
    await setupMockSupabase(page, { currentUserType: 'standard' });

    await page.fill('input[type="email"]', 'journalist@newzroom.in');
    await page.fill('input[type="password"]', 'validpassword');
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should toggle to sign up form and show register instructions', async ({ page }) => {
    const toggleButton = page.locator('button', { hasText: "Don't have an account? Sign Up" });
    await expect(toggleButton).toBeVisible();
    await toggleButton.click();

    // Check UI updates
    await expect(page.locator('h1')).toHaveText('Create Account');
    await expect(page.locator('button[type="submit"]')).toHaveText(/Sign Up/);

    // Switch back to Login
    await page.locator('button', { hasText: "Already have an account? Login" }).click();
    await expect(page.locator('h1')).toHaveText('Welcome Back');
  });

  test('should sign up successfully and show confirmation message', async ({ page }) => {
    // Switch to Sign Up
    await page.locator('button', { hasText: "Don't have an account? Sign Up" }).click();

    await page.fill('input[type="email"]', 'newuser@newzroom.in');
    await page.fill('input[type="password"]', 'securepass123');
    await page.click('button[type="submit"]');

    const successMessage = page.locator('div.bg-green-500\\/10');
    await expect(successMessage).toBeVisible();
    await expect(successMessage).toContainText('Check your email for verification link!');
  });
});
