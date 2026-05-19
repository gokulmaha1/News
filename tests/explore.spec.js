import { test, expect } from '@playwright/test';
import { setupMockSupabase, MOCK_CARDS } from './helpers';

test.describe('Explore Feed Page', () => {
  test.beforeEach(async ({ page }) => {
    // Start with logged in standard user and mock community cards
    await setupMockSupabase(page, {
      currentUserType: 'standard',
      customCards: [
        {
          id: 'explore-card-1',
          user_id: 'standard-user-uuid',
          title: 'பயிற்சி அட்டை 1',
          template_id: 1,
          content: {
            title: 'பயிற்சி அட்டை 1',
            description: 'சென்னையில் பெய்து வரும் கனமழை',
            category: 'trending',
            reporter: 'செய்திப் பிரிவு',
            bullets: []
          },
          created_at: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: 'explore-card-2',
          user_id: 'pro-user-uuid',
          title: 'Tamil Pro Template Card',
          template_id: 2,
          content: {
            title: 'Tamil Pro Template Card',
            description: 'முக்கிய செய்திகள்',
            category: 'latest',
            reporter: 'விளையாட்டுப் பிரிவு',
            bullets: []
          },
          created_at: new Date(Date.now() - 7200000).toISOString()
        }
      ]
    });
    await page.goto('/explore');
  });

  test('should display community page headers and loaded card grid', async ({ page }) => {
    await expect(page.locator('h1').first()).toHaveText('Explore newsroom');
    await expect(page.locator('p', { hasText: 'Discover news cards' })).toBeVisible();

    // Verify community card previews are listed
    await expect(page.locator('h3', { hasText: 'பயிற்சி அட்டை 1' })).toBeVisible();
    await expect(page.locator('h3', { hasText: 'Tamil Pro Template Card' })).toBeVisible();
  });

  test('should filter community cards in grid via search input field', async ({ page }) => {
    const searchInput = page.locator('input[placeholder="Search news cards..."]');
    await searchInput.fill('Pro Template');

    // Should display matching cards and hide non-matching cards
    await expect(page.locator('h3', { hasText: 'Tamil Pro Template Card' })).toBeVisible();
    await expect(page.locator('h3', { hasText: 'பயிற்சி அட்டை 1' })).not.toBeVisible();
  });

  test('should toggle category sorting buttons', async ({ page }) => {
    const trendingBtn = page.locator('button:has-text("trending")');
    await trendingBtn.click();
    await expect(trendingBtn).toHaveClass(/bg-rose-600/); // active styling class
  });
});
