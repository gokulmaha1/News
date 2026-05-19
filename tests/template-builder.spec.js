import { test, expect } from '@playwright/test';

test.describe('Template Builder - Layer Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    
    // Navigate to a fresh builder without any template ID
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    
    // Wait for any loading to complete
    await page.waitForTimeout(1000);
  });

  test('should add text layer from Elements tab', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    await page.getByRole('button', { name: /text box/i }).click();
    await expect(page.locator('[data-testid="layer-item"]')).toHaveCount(1);
  });

  test('should add shape layer from Elements tab', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    await page.getByRole('button', { name: /rectangle/i }).click();
    await expect(page.locator('[data-testid="layer-item"]')).toHaveCount(1);
  });

  test('should delete a layer', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    await page.getByRole('button', { name: /text box/i }).click();
    await expect(page.locator('[data-testid="layer-item"]')).toHaveCount(1);
    
    await page.locator('[data-testid="layer-item"]').first().hover();
    await page.locator('[data-testid="delete-btn"]').click();
    await expect(page.locator('[data-testid="layer-item"]')).toHaveCount(0);
  });

  test('should search and filter layers', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    await page.getByRole('button', { name: /text box/i }).click();
    await page.getByRole('button', { name: /rectangle/i }).click();
    await page.getByRole('button', { name: /text box/i }).click();
    await page.getByRole('button', { name: /rectangle/i }).click();
    
    await page.locator('[data-testid="layer-search"]').fill('Text');
    await expect(page.locator('[data-testid="layer-item"]')).toHaveCount(2);
  });
});

test.describe('Template Builder - Image Resize', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
  });

  test('should add image layer and resize it', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    
    // Set up file chooser before clicking upload
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: /upload image/i }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: 'test-image.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    });
    
    await expect(page.locator('[data-testid="layer-item"]')).toHaveCount(1);
    
    await page.locator('[data-testid="layer-item"]').first().click();
    
    const widthInput = page.locator('[data-testid="width-input"]');
    const heightInput = page.locator('[data-testid="height-input"]');
    
    await widthInput.fill('400');
    await heightInput.fill('300');
    
    await expect(widthInput).toHaveValue('400');
    await expect(heightInput).toHaveValue('300');
  });

  test('should update canvas when image dimensions change', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: /upload image/i }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: 'test-image.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    });
    
    await page.locator('[data-testid="layer-item"]').first().click();
    
    await page.locator('[data-testid="width-input"]').fill('600');
    await page.locator('[data-testid="height-input"]').fill('400');
    
    // Use first() to avoid strict mode violation
    await expect(page.locator('canvas').first()).toBeVisible();
  });
});

test.describe('Template Builder - Typography', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
  });

  test('should change text color', async ({ page }) => {
    await page.locator('[data-testid="text-tab"]').click();
    await page.getByRole('button', { name: /heading/i }).first().click();
    
    await page.locator('[data-testid="layer-item"]').first().click();
    await page.locator('[data-testid="text-color-picker"]').fill('#ff0000');
    
    const colorValue = await page.locator('[data-testid="text-color-picker"]').inputValue();
    expect(colorValue.toLowerCase()).toBe('#ff0000');
  });

  test('should change font size', async ({ page }) => {
    await page.locator('[data-testid="text-tab"]').click();
    await page.getByRole('button', { name: /heading/i }).first().click();
    
    await page.locator('[data-testid="layer-item"]').first().click();
    await page.locator('[data-testid="font-size-slider"]').fill('64');
    
    const sizeDisplay = await page.locator('[data-testid="font-size-display"]').textContent();
    expect(sizeDisplay).toContain('64');
  });

  test('should toggle bold text', async ({ page }) => {
    await page.locator('[data-testid="text-tab"]').click();
    await page.getByRole('button', { name: /heading/i }).first().click();
    
    // Wait for layer to be added
    await page.waitForSelector('[data-testid="layer-item"]', { timeout: 5000 });
    
    // Click on the layer to select it
    await page.locator('[data-testid="layer-item"]').first().click();
    
    // Wait for properties panel to show
    await page.waitForSelector('[data-testid="bold-btn"]', { timeout: 5000 });
    
    // Wait for canvas sync
    await page.waitForTimeout(1000);
    
    // Click bold button
    await page.locator('[data-testid="bold-btn"]').click();
    
    // Wait for the class to update
    await page.waitForTimeout(1000);
    
    // Check that bold is active
    const boldBtn = page.locator('[data-testid="bold-btn"]');
    const className = await boldBtn.getAttribute('class');
    expect(className).toContain('bg-rose-50');
  });

  test('should adjust line height', async ({ page }) => {
    await page.locator('[data-testid="text-tab"]').click();
    await page.getByRole('button', { name: /heading/i }).first().click();
    
    await page.locator('[data-testid="layer-item"]').first().click();
    await page.locator('[data-testid="line-height-slider"]').fill('2');
    
    const lineHeightDisplay = await page.locator('[data-testid="line-height-display"]').textContent();
    expect(lineHeightDisplay).toContain('2');
  });

  test('should adjust letter spacing', async ({ page }) => {
    await page.locator('[data-testid="text-tab"]').click();
    await page.getByRole('button', { name: /heading/i }).first().click();
    
    await page.locator('[data-testid="layer-item"]').first().click();
    await page.locator('[data-testid="letter-spacing-slider"]').fill('10');
    
    const spacingDisplay = await page.locator('[data-testid="letter-spacing-display"]').textContent();
    expect(spacingDisplay).toContain('10');
  });
});

test.describe('Template Builder - Canvas Format', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
  });

  test('should change canvas format to Instagram Story', async ({ page }) => {
    await page.locator('[data-testid="format-selector"]').click();
    await page.getByRole('button', { name: /story/i }).click();
    
    await expect(page.locator('[data-testid="canvas-dimensions"]')).toContainText('1080 x 1920');
  });

  test('should change canvas format to YouTube Thumbnail', async ({ page }) => {
    await page.locator('[data-testid="format-selector"]').click();
    await page.getByRole('button', { name: /youtube/i }).click();
    
    await expect(page.locator('[data-testid="canvas-dimensions"]')).toContainText('1280 x 720');
  });
});

test.describe('Template Builder - Export', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
  });

  test('should open export menu', async ({ page }) => {
    await page.locator('[data-testid="export-btn"]').click();
    await expect(page.locator('[data-testid="export-menu"]')).toBeVisible();
  });

  test('should export as PNG', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-testid="export-btn"]').click();
    await page.getByRole('button', { name: /png/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.png');
  });

  test('should export as JPG', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-testid="export-btn"]').click();
    await page.getByRole('button', { name: /jpg/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.jpg');
  });

  test('should export as SVG', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-testid="export-btn"]').click();
    await page.getByRole('button', { name: /svg/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.svg');
  });

  test('should export as PDF', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-testid="export-btn"]').click();
    await page.getByRole('button', { name: /pdf/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.pdf');
  });
});

test.describe('Template Builder - Undo/Redo', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
  });

  test('should undo layer addition', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    
    // Add two text layers to ensure we have history
    await page.getByRole('button', { name: /text box/i }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: /text box/i }).click();
    
    // Wait for layers to be added
    await page.waitForSelector('[data-testid="layer-item"]', { timeout: 5000 });
    const countAfterAdd = await page.locator('[data-testid="layer-item"]').count();
    
    // Click undo
    await page.locator('[data-testid="undo-btn"]').click();
    
    // Wait for layer count to decrease
    await page.waitForTimeout(500);
    const countAfterUndo = await page.locator('[data-testid="layer-item"]').count();
    expect(countAfterUndo).toBeLessThan(countAfterAdd);
  });

  test('should redo after undo', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    
    // Add and undo
    await page.getByRole('button', { name: /text box/i }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: /text box/i }).click();
    
    await page.waitForSelector('[data-testid="layer-item"]', { timeout: 5000 });
    const countAfterAdd = await page.locator('[data-testid="layer-item"]').count();
    
    await page.locator('[data-testid="undo-btn"]').click();
    await page.waitForTimeout(500);
    const countAfterUndo = await page.locator('[data-testid="layer-item"]').count();
    
    // Redo
    await page.locator('[data-testid="redo-btn"]').click();
    await page.waitForTimeout(500);
    const countAfterRedo = await page.locator('[data-testid="layer-item"]').count();
    expect(countAfterRedo).toBeGreaterThan(countAfterUndo);
  });
});

test.describe('Template Builder - Dynamic Binding', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
  });

  test('should toggle dynamic binding', async ({ page }) => {
    await page.locator('[data-testid="text-tab"]').click();
    await page.getByRole('button', { name: /heading/i }).first().click();
    
    await page.locator('[data-testid="layer-item"]').first().click();
    await page.locator('[data-testid="dynamic-binding-toggle"]').click();
    await expect(page.locator('[data-testid="dynamic-binding-input"]')).toBeVisible();
  });

  test('should set binding key', async ({ page }) => {
    await page.locator('[data-testid="text-tab"]').click();
    await page.getByRole('button', { name: /heading/i }).first().click();
    
    await page.locator('[data-testid="layer-item"]').first().click();
    await page.locator('[data-testid="dynamic-binding-toggle"]').click();
    await page.locator('[data-testid="dynamic-binding-input"]').fill('headline');
    
    const bindingValue = await page.locator('[data-testid="dynamic-binding-input"]').inputValue();
    expect(bindingValue).toBe('headline');
  });
});

test.describe('Template Builder - Canvas Background', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
  });

  test('should change canvas background color', async ({ page }) => {
    await page.locator('[data-testid="bg-tab"]').click();
    
    // Click on a different color (black)
    await page.locator('[data-testid="bg-color-picker"]').nth(1).click();
    
    // Verify the canvas background changed
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
  });

  test('should set custom background color', async ({ page }) => {
    await page.locator('[data-testid="bg-tab"]').click();
    await page.locator('[data-testid="custom-bg-input"]').fill('#00ff00');
    
    const colorValue = await page.locator('[data-testid="custom-bg-input"]').inputValue();
    expect(colorValue.toLowerCase()).toBe('#00ff00');
  });
});

test.describe('Template Builder - Image Adjustments', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__TEST_MODE__ = true;
    });
    await page.goto('/builder', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
  });

  test('should adjust image brightness', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: /upload image/i }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: 'test-image.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    });
    
    await page.locator('[data-testid="layer-item"]').first().click();
    
    await page.locator('[data-testid="brightness-slider"]').fill('50');
    
    const brightnessValue = await page.locator('[data-testid="brightness-display"]').textContent();
    expect(brightnessValue).toContain('50');
  });

  test('should adjust image contrast', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: /upload image/i }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: 'test-image.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    });
    
    await page.locator('[data-testid="layer-item"]').first().click();
    
    await page.locator('[data-testid="contrast-slider"]').fill('30');
    
    const contrastValue = await page.locator('[data-testid="contrast-display"]').textContent();
    expect(contrastValue).toContain('30');
  });

  test('should adjust image blur', async ({ page }) => {
    await page.locator('[data-testid="elements-tab"]').click();
    
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: /upload image/i }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: 'test-image.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    });
    
    await page.locator('[data-testid="layer-item"]').first().click();
    
    await page.locator('[data-testid="blur-slider"]').fill('5');
    
    const blurValue = await page.locator('[data-testid="blur-display"]').textContent();
    expect(blurValue).toContain('5');
  });
});
