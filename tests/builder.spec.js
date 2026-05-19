import { test, expect } from '@playwright/test';
import { setupMockSupabase, MOCK_TEMPLATES } from './helpers';

test.describe('Canva Template Builder Page', () => {
  test.beforeEach(async ({ page }) => {
    // Start with admin logged in (has Pro tier so builder is unlocked)
    await setupMockSupabase(page, {
      currentUserType: 'admin',
    });
    await page.goto('/builder');
  });

  test('should load canvas builder shell with defaults', async ({ page }) => {
    await expect(page.locator('span', { hasText: 'Live Builder Mode' })).toBeVisible();

    // Default template title name should be editable
    const titleInput = page.locator('input[value="New Dynamic Template"]');
    await expect(titleInput).toBeVisible();
    await titleInput.fill('Breaking News Template 2026');

    // Canvas sizes label should display correctly
    await expect(page.locator('div', { hasText: '1080 x 1080 PX' }).first()).toBeVisible();
  });

  test('should support toggling left toolbar between Layers and Elements', async ({ page }) => {
    // Click Elements tab
    await page.click('button:has-text("Elements")');
    await expect(page.locator('span', { hasText: 'Text' })).toBeVisible();
    await expect(page.locator('span', { hasText: 'Shape' })).toBeVisible();

    // Click back to Layers
    await page.click('button:has-text("Layers")');
    await expect(page.locator('p', { hasText: 'No layers added yet' })).toBeVisible();
  });

  test('should support adding text layers and displaying them in layer manager', async ({ page }) => {
    // Click Elements tab and add Text
    await page.click('button:has-text("Elements")');
    await page.click('button:has-text("Text")');

    // Toggle back to Layers
    await page.click('button:has-text("Layers")');

    // Verify text layer was added to list
    await expect(page.locator('span', { hasText: 'Text 1' })).toBeVisible();

    // Verify it is selected
    const layerContainer = page.locator('div.group', { hasText: 'Text 1' });
    await expect(layerContainer).toHaveClass(/border-rose-500/); // selected highlight styling
  });

  test('should support saving template changes successfully and updating template ID in url', async ({ page }) => {
    // Mock the insert template endpoint
    const mockTemplateId = 'mocked-template-uuid';
    await page.route('**/rest/v1/dynamic_templates**', async (route) => {
      if (route.request().method() === 'POST') {
        const acceptHeader = route.request().headers()['accept'] || '';
        const isSingleObject = acceptHeader.includes('vnd.pgrst.object+json');
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(isSingleObject ? { id: mockTemplateId, name: 'Breaking News Template 2026', config: {} } : [{ id: mockTemplateId, name: 'Breaking News Template 2026', config: {} }]),
        });
      }
      return route.continue();
    });

    // Alert successful save check
    page.on('dialog', async (dialog) => {
      expect(dialog.message()).toContain('Template saved successfully!');
      await dialog.accept();
    });

    const titleInput = page.locator('input[value="New Dynamic Template"]');
    await titleInput.fill('Breaking News Template 2026');

    // Click Save Project
    const saveBtn = page.locator('button:has-text("Save Project")');
    await saveBtn.click();

    // URL should redirect with the template UUID
    await expect(page).toHaveURL(new RegExp(`\\?id=${mockTemplateId}`));
  });
});
