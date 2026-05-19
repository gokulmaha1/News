# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: template-builder.spec.js >> Template Builder - Canvas Background >> should change canvas background color
- Location: tests\template-builder.spec.js:362:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('canvas')
Expected: visible
Error: strict mode violation: locator('canvas') resolved to 2 elements:
    1) <canvas width="608" height="656" class="lower-canvas"></canvas> aka locator('canvas').first()
    2) <canvas width="608" height="656" class="upper-canvas "></canvas> aka locator('canvas').nth(1)

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('canvas')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - button [ref=e6] [cursor=pointer]:
        - img [ref=e7]
      - generic [ref=e10]:
        - textbox [ref=e11]: New Dynamic Template
        - generic [ref=e12]: Live Builder Mode
    - generic [ref=e14]:
      - button [disabled] [ref=e15]:
        - img [ref=e16]
      - button [disabled] [ref=e19]:
        - img [ref=e20]
      - button [ref=e24] [cursor=pointer]:
        - img [ref=e25]
    - generic [ref=e30]:
      - button "Custom 800x800" [ref=e32] [cursor=pointer]:
        - img [ref=e33]
        - generic [ref=e35]: Custom
        - generic [ref=e36]: 800x800
      - button "Preview" [ref=e37] [cursor=pointer]:
        - img [ref=e38]
        - generic [ref=e41]: Preview
      - button "Export" [ref=e43] [cursor=pointer]:
        - img [ref=e44]
        - text: Export
      - button "Save" [ref=e47] [cursor=pointer]:
        - img [ref=e48]
        - text: Save
  - generic [ref=e52]:
    - complementary [ref=e53]:
      - generic [ref=e54]:
        - button "Elements" [ref=e55] [cursor=pointer]:
          - img [ref=e56]
          - text: Elements
        - button "Text" [ref=e57] [cursor=pointer]:
          - img [ref=e58]
          - text: Text
        - button "Uploads" [ref=e60] [cursor=pointer]:
          - img [ref=e61]
          - text: Uploads
        - button "BG" [ref=e65] [cursor=pointer]:
          - img [ref=e66]
          - text: BG
        - button "Templates" [ref=e72] [cursor=pointer]:
          - img [ref=e73]
          - text: Templates
      - generic [ref=e77]:
        - generic [ref=e78]:
          - paragraph [ref=e79]: Canvas Background
          - generic [ref=e80]:
            - button [ref=e81] [cursor=pointer]
            - button [active] [ref=e82] [cursor=pointer]
            - button [ref=e83] [cursor=pointer]
            - button [ref=e84] [cursor=pointer]
            - button [ref=e85] [cursor=pointer]
            - button [ref=e86] [cursor=pointer]
            - button [ref=e87] [cursor=pointer]
            - button [ref=e88] [cursor=pointer]
            - button [ref=e89] [cursor=pointer]
            - button [ref=e90] [cursor=pointer]
            - button [ref=e91] [cursor=pointer]
            - button [ref=e92] [cursor=pointer]
          - generic [ref=e93]:
            - textbox [ref=e94] [cursor=pointer]: "#000000"
            - textbox [ref=e95]: "#000000"
        - paragraph [ref=e97]: Layers
        - generic [ref=e98]:
          - img [ref=e99]
          - paragraph [ref=e103]: No layers yet
    - main [ref=e104]:
      - generic [ref=e105]:
        - generic [ref=e106]:
          - img [ref=e107]
          - text: 800 x 800 PX
        - generic [ref=e113]:
          - button [ref=e114] [cursor=pointer]:
            - img [ref=e115]
          - button "100%" [ref=e118] [cursor=pointer]
          - button [ref=e119] [cursor=pointer]:
            - img [ref=e120]
        - generic [ref=e124]:
          - button [ref=e125] [cursor=pointer]:
            - img [ref=e126]
          - button [ref=e128] [cursor=pointer]:
            - img [ref=e129]
    - complementary [ref=e138]:
      - generic [ref=e139]:
        - heading "Properties" [level=3] [ref=e141]
        - generic [ref=e142]:
          - img [ref=e144]
          - heading "No Element Selected" [level=4] [ref=e146]
          - paragraph [ref=e147]: Select an element to edit its properties
        - generic [ref=e148]:
          - heading "Canvas" [level=3] [ref=e149]
          - generic [ref=e150]:
            - generic [ref=e151]:
              - generic [ref=e152]:
                - paragraph [ref=e153]: Background
                - paragraph [ref=e154]: "#000000"
              - textbox [ref=e155] [cursor=pointer]: "#000000"
            - generic [ref=e156]:
              - generic [ref=e157]:
                - paragraph [ref=e158]: Format
                - paragraph [ref=e159]: 800 x 800
              - button [ref=e160] [cursor=pointer]:
                - img [ref=e161]
```

# Test source

```ts
  270 |     });
  271 |     await page.goto('/builder', { waitUntil: 'domcontentloaded' });
  272 |     await page.waitForSelector('canvas', { timeout: 15000 });
  273 |     await page.waitForTimeout(1000);
  274 |   });
  275 | 
  276 |   test('should undo layer addition', async ({ page }) => {
  277 |     await page.locator('[data-testid="elements-tab"]').click();
  278 |     
  279 |     // Add two text layers to ensure we have history
  280 |     await page.getByRole('button', { name: /text box/i }).click();
  281 |     await page.waitForTimeout(500);
  282 |     await page.getByRole('button', { name: /text box/i }).click();
  283 |     
  284 |     // Wait for layers to be added
  285 |     await page.waitForSelector('[data-testid="layer-item"]', { timeout: 5000 });
  286 |     const countAfterAdd = await page.locator('[data-testid="layer-item"]').count();
  287 |     
  288 |     // Click undo
  289 |     await page.locator('[data-testid="undo-btn"]').click();
  290 |     
  291 |     // Wait for layer count to decrease
  292 |     await page.waitForTimeout(500);
  293 |     const countAfterUndo = await page.locator('[data-testid="layer-item"]').count();
  294 |     expect(countAfterUndo).toBeLessThan(countAfterAdd);
  295 |   });
  296 | 
  297 |   test('should redo after undo', async ({ page }) => {
  298 |     await page.locator('[data-testid="elements-tab"]').click();
  299 |     
  300 |     // Add and undo
  301 |     await page.getByRole('button', { name: /text box/i }).click();
  302 |     await page.waitForTimeout(500);
  303 |     await page.getByRole('button', { name: /text box/i }).click();
  304 |     
  305 |     await page.waitForSelector('[data-testid="layer-item"]', { timeout: 5000 });
  306 |     const countAfterAdd = await page.locator('[data-testid="layer-item"]').count();
  307 |     
  308 |     await page.locator('[data-testid="undo-btn"]').click();
  309 |     await page.waitForTimeout(500);
  310 |     const countAfterUndo = await page.locator('[data-testid="layer-item"]').count();
  311 |     
  312 |     // Redo
  313 |     await page.locator('[data-testid="redo-btn"]').click();
  314 |     await page.waitForTimeout(500);
  315 |     const countAfterRedo = await page.locator('[data-testid="layer-item"]').count();
  316 |     expect(countAfterRedo).toBeGreaterThan(countAfterUndo);
  317 |   });
  318 | });
  319 | 
  320 | test.describe('Template Builder - Dynamic Binding', () => {
  321 |   test.beforeEach(async ({ page }) => {
  322 |     await page.addInitScript(() => {
  323 |       window.__TEST_MODE__ = true;
  324 |     });
  325 |     await page.goto('/builder', { waitUntil: 'domcontentloaded' });
  326 |     await page.waitForSelector('canvas', { timeout: 15000 });
  327 |     await page.waitForTimeout(1000);
  328 |   });
  329 | 
  330 |   test('should toggle dynamic binding', async ({ page }) => {
  331 |     await page.locator('[data-testid="text-tab"]').click();
  332 |     await page.getByRole('button', { name: /heading/i }).first().click();
  333 |     
  334 |     await page.locator('[data-testid="layer-item"]').first().click();
  335 |     await page.locator('[data-testid="dynamic-binding-toggle"]').click();
  336 |     await expect(page.locator('[data-testid="dynamic-binding-input"]')).toBeVisible();
  337 |   });
  338 | 
  339 |   test('should set binding key', async ({ page }) => {
  340 |     await page.locator('[data-testid="text-tab"]').click();
  341 |     await page.getByRole('button', { name: /heading/i }).first().click();
  342 |     
  343 |     await page.locator('[data-testid="layer-item"]').first().click();
  344 |     await page.locator('[data-testid="dynamic-binding-toggle"]').click();
  345 |     await page.locator('[data-testid="dynamic-binding-input"]').fill('headline');
  346 |     
  347 |     const bindingValue = await page.locator('[data-testid="dynamic-binding-input"]').inputValue();
  348 |     expect(bindingValue).toBe('headline');
  349 |   });
  350 | });
  351 | 
  352 | test.describe('Template Builder - Canvas Background', () => {
  353 |   test.beforeEach(async ({ page }) => {
  354 |     await page.addInitScript(() => {
  355 |       window.__TEST_MODE__ = true;
  356 |     });
  357 |     await page.goto('/builder', { waitUntil: 'domcontentloaded' });
  358 |     await page.waitForSelector('canvas', { timeout: 15000 });
  359 |     await page.waitForTimeout(1000);
  360 |   });
  361 | 
  362 |   test('should change canvas background color', async ({ page }) => {
  363 |     await page.locator('[data-testid="bg-tab"]').click();
  364 |     
  365 |     // Click on a different color (black)
  366 |     await page.locator('[data-testid="bg-color-picker"]').nth(1).click();
  367 |     
  368 |     // Verify the canvas background changed
  369 |     const canvas = page.locator('canvas');
> 370 |     await expect(canvas).toBeVisible();
      |                          ^ Error: expect(locator).toBeVisible() failed
  371 |   });
  372 | 
  373 |   test('should set custom background color', async ({ page }) => {
  374 |     await page.locator('[data-testid="bg-tab"]').click();
  375 |     await page.locator('[data-testid="custom-bg-input"]').fill('#00ff00');
  376 |     
  377 |     const colorValue = await page.locator('[data-testid="custom-bg-input"]').inputValue();
  378 |     expect(colorValue.toLowerCase()).toBe('#00ff00');
  379 |   });
  380 | });
  381 | 
  382 | test.describe('Template Builder - Image Adjustments', () => {
  383 |   test.beforeEach(async ({ page }) => {
  384 |     await page.addInitScript(() => {
  385 |       window.__TEST_MODE__ = true;
  386 |     });
  387 |     await page.goto('/builder', { waitUntil: 'domcontentloaded' });
  388 |     await page.waitForSelector('canvas', { timeout: 15000 });
  389 |     await page.waitForTimeout(1000);
  390 |   });
  391 | 
  392 |   test('should adjust image brightness', async ({ page }) => {
  393 |     await page.locator('[data-testid="elements-tab"]').click();
  394 |     
  395 |     const fileChooserPromise = page.waitForEvent('filechooser');
  396 |     await page.getByRole('button', { name: /upload image/i }).click();
  397 |     const fileChooser = await fileChooserPromise;
  398 |     await fileChooser.setFiles({
  399 |       name: 'test-image.png',
  400 |       mimeType: 'image/png',
  401 |       buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  402 |     });
  403 |     
  404 |     await page.locator('[data-testid="layer-item"]').first().click();
  405 |     
  406 |     await page.locator('[data-testid="brightness-slider"]').fill('50');
  407 |     
  408 |     const brightnessValue = await page.locator('[data-testid="brightness-display"]').textContent();
  409 |     expect(brightnessValue).toContain('50');
  410 |   });
  411 | 
  412 |   test('should adjust image contrast', async ({ page }) => {
  413 |     await page.locator('[data-testid="elements-tab"]').click();
  414 |     
  415 |     const fileChooserPromise = page.waitForEvent('filechooser');
  416 |     await page.getByRole('button', { name: /upload image/i }).click();
  417 |     const fileChooser = await fileChooserPromise;
  418 |     await fileChooser.setFiles({
  419 |       name: 'test-image.png',
  420 |       mimeType: 'image/png',
  421 |       buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  422 |     });
  423 |     
  424 |     await page.locator('[data-testid="layer-item"]').first().click();
  425 |     
  426 |     await page.locator('[data-testid="contrast-slider"]').fill('30');
  427 |     
  428 |     const contrastValue = await page.locator('[data-testid="contrast-display"]').textContent();
  429 |     expect(contrastValue).toContain('30');
  430 |   });
  431 | 
  432 |   test('should adjust image blur', async ({ page }) => {
  433 |     await page.locator('[data-testid="elements-tab"]').click();
  434 |     
  435 |     const fileChooserPromise = page.waitForEvent('filechooser');
  436 |     await page.getByRole('button', { name: /upload image/i }).click();
  437 |     const fileChooser = await fileChooserPromise;
  438 |     await fileChooser.setFiles({
  439 |       name: 'test-image.png',
  440 |       mimeType: 'image/png',
  441 |       buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  442 |     });
  443 |     
  444 |     await page.locator('[data-testid="layer-item"]').first().click();
  445 |     
  446 |     await page.locator('[data-testid="blur-slider"]').fill('5');
  447 |     
  448 |     const blurValue = await page.locator('[data-testid="blur-display"]').textContent();
  449 |     expect(blurValue).toContain('5');
  450 |   });
  451 | });
  452 | 
```