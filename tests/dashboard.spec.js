import { test, expect } from '@playwright/test';
import { setupMockSupabase, MOCK_CARDS } from './helpers';

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    // Start with standard user who has completed wizard and has 2 cards
    await setupMockSupabase(page, {
      currentUserType: 'standard',
    });
    await page.goto('/dashboard');
  });

  test('should load dashboard headers and card count correctly', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Welcome Back!');
    await expect(page.locator('p', { hasText: 'You have 2 saved news card projects.' })).toBeVisible();
  });

  test('should display premium ad cards for free tier user', async ({ page }) => {
    await expect(page.locator('h2', { hasText: 'Unlock Direct Posting' })).toBeVisible();
    await expect(page.locator('h2', { hasText: 'Team Collaboration' })).toBeVisible();
  });

  test('should render saved card projects inside the grid', async ({ page }) => {
    // Verify first card
    const firstCardTitle = page.locator('h3', { hasText: MOCK_CARDS[0].title });
    await expect(firstCardTitle).toBeVisible();

    // Verify second card
    const secondCardTitle = page.locator('h3', { hasText: MOCK_CARDS[1].title });
    await expect(secondCardTitle).toBeVisible();
  });

  test('should redirect to editor when clicking Create New', async ({ page }) => {
    await page.click('a:has-text("Create New")');
    await expect(page).toHaveURL(/\/editor/);
  });

  test('should delete a card project successfully', async ({ page }) => {
    // Find the first card grid item specifically matching its title (prevents matching header ad cards)
    const firstCardElement = page.locator('.group', { hasText: MOCK_CARDS[0].title });

    // Locate delete button inside overlay
    const deleteButton = firstCardElement.locator('button').nth(1);

    // Setup network response mock to return 1 card now (since we deleted one)
    let hasDeleted = false;
    await page.route('**/rest/v1/cards**', async (route) => {
      const method = route.request().method();
      if (method === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(hasDeleted ? [MOCK_CARDS[1]] : MOCK_CARDS),
        });
      }
      if (method === 'DELETE') {
        hasDeleted = true;
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
      }
      return route.continue();
    });

    await deleteButton.click({ force: true });

    // Verify project list is updated
    await expect(page.locator('p', { hasText: 'You have 1 saved news card projects.' })).toBeVisible();
    await expect(page.locator('h3', { hasText: MOCK_CARDS[0].title })).not.toBeVisible();
    await expect(page.locator('h3', { hasText: MOCK_CARDS[1].title })).toBeVisible();
  });
});
