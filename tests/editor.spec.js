import { test, expect } from '@playwright/test';
import { setupMockSupabase, MOCK_CARDS, MOCK_PROFILES } from './helpers';

test.describe('News Card Editor Page', () => {
  test.describe('Free Tier User', () => {
    test.beforeEach(async ({ page }) => {
      await setupMockSupabase(page, {
        currentUserType: 'standard', // Free user
      });
      await page.goto('/editor');
    });

    test('should load editor with defaults and toggle theme', async ({ page }) => {
      // Check for cloud sync indicator
      await expect(page.locator('span', { hasText: 'Cloud Sync Active' })).toBeVisible();

      // Check default title input
      const titleInput = page.locator('input[placeholder="Untitled newzroom Card"]');
      await expect(titleInput).toHaveValue('BREAKING NEWS: Major Updates Today');

      // Theme toggle should change icon
      const themeBtn = page.locator('header button').first();
      await themeBtn.click();
      // Should now be dark mode / light mode toggle success
    });

    test('should allow editing card title and content fields', async ({ page }) => {
      const titleInput = page.locator('input[placeholder="Untitled newzroom Card"]');
      await titleInput.fill('முக்கிய அறிவிப்பு: கனமழை எச்சரிக்கை');
      await expect(titleInput).toHaveValue('முக்கிய அறிவிப்பு: கனமழை எச்சரிக்கை');
    });

    test('should save a new news card and redirect with new ID in URL', async ({ page }) => {
      // Mock subsequent save that assigns a card ID
      const mockCardId = 'newly-created-card-id';
      
      await page.route('**/rest/v1/cards**', async (route) => {
        if (route.request().method() === 'POST') {
          const acceptHeader = route.request().headers()['accept'] || '';
          const isSingleObject = acceptHeader.includes('vnd.pgrst.object+json');
          return route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify(isSingleObject ? { id: mockCardId, title: 'வணக்கம் சென்னை', template_id: 1, content: {} } : [{ id: mockCardId, title: 'வணக்கம் சென்னை', template_id: 1, content: {} }]),
          });
        }
        return route.continue();
      });

      const titleInput = page.locator('input[placeholder="Untitled newzroom Card"]');
      await titleInput.fill('வணக்கம் சென்னை');

      const saveBtn = page.locator('button:has-text("Save")');
      await saveBtn.click();

      // URL should now include the new ID
      await expect(page).toHaveURL(new RegExp(`\\?id=${mockCardId}`));
      await expect(page.locator('button:has-text("Saved!")')).toBeVisible();
    });

    test('should open export menu and show export options', async ({ page }) => {
      const exportBtn = page.locator('button:has-text("Export")');
      await exportBtn.click();

      // Export items should appear
      await expect(page.locator('button:has-text("PNG Image")')).toBeVisible();
      await expect(page.locator('button:has-text("JPG Image")')).toBeVisible();
      await expect(page.locator('button:has-text("PDF Document")')).toBeVisible();
    });

    test('should prevent direct posting and redirect free user to subscription plan', async ({ page }) => {
      // Set up dialog handler to dismiss the direct post alert
      page.on('dialog', async (dialog) => {
        expect(dialog.message()).toContain('Direct posting is a Premium feature');
        await dialog.accept();
      });

      const postBtn = page.locator('button:has-text("Post")');
      await postBtn.click();

      // Modal should appear
      await expect(page.locator('h2', { hasText: 'Direct Publishing' })).toBeVisible();

      // Click Instagram
      await page.click('button:has-text("Instagram")');

      // Free tier should redirect to subscription page
      await expect(page).toHaveURL(/\/subscription/);
    });
  });

  test.describe('Premium Pro Tier User', () => {
    test.beforeEach(async ({ page }) => {
      await setupMockSupabase(page, {
        currentUserType: 'pro', // Pro user
      });
      await page.goto('/editor');
    });

    test('should allow premium user to directly publish cards to social media', async ({ page }) => {
      // Set up a mock successful post endpoint response for socialService
      await page.route('**/api/social/post**', async (route) => {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, url: 'https://instagram.com/p/mock-post-id' }),
        });
      });

      // Handle successful post dialog notification
      page.on('dialog', async (dialog) => {
        expect(dialog.message()).toContain('Successfully posted to Instagram!');
        await dialog.accept();
      });

      // Click Post
      await page.click('button:has-text("Post")');

      // Click Instagram inside modal
      await page.click('button:has-text("Instagram")');

      // Modal should hide or finish posting
      await expect(page.locator('h2', { hasText: 'Direct Publishing' })).not.toBeVisible();
    });
  });
});
