# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: template-builder.spec.js >> Template Builder - Undo/Redo >> should redo after undo
- Location: tests\template-builder.spec.js:297:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[data-testid="undo-btn"]')
    - locator resolved to <button disabled data-testid="undo-btn" class="p-2 text-neutral-500 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30 transition-all rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    53 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable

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
          - paragraph [ref=e79]: Add Elements
          - button "Text Box Add editable text" [active] [ref=e80] [cursor=pointer]:
            - img [ref=e82]
            - generic [ref=e84]:
              - paragraph [ref=e85]: Text Box
              - paragraph [ref=e86]: Add editable text
          - button "Rectangle Add colored shape" [ref=e87] [cursor=pointer]:
            - img [ref=e89]
            - generic [ref=e91]:
              - paragraph [ref=e92]: Rectangle
              - paragraph [ref=e93]: Add colored shape
          - button "Upload Image From your device" [ref=e94] [cursor=pointer]:
            - img [ref=e96]
            - generic [ref=e100]:
              - paragraph [ref=e101]: Upload Image
              - paragraph [ref=e102]: From your device
        - paragraph [ref=e104]: Layers
        - generic [ref=e106] [cursor=pointer]:
          - img [ref=e108]
          - generic [ref=e110]: Text 2
          - button "Hide" [ref=e111]:
            - img [ref=e112]
          - button "Lock" [ref=e115]:
            - img [ref=e116]
          - button [ref=e119]:
            - img [ref=e120]
        - generic [ref=e124] [cursor=pointer]:
          - img [ref=e126]
          - generic [ref=e128]: Text 1
          - button "Hide" [ref=e129]:
            - img [ref=e130]
          - button "Lock" [ref=e133]:
            - img [ref=e134]
          - button [ref=e137]:
            - img [ref=e138]
    - main [ref=e141]:
      - generic [ref=e142]:
        - generic [ref=e143]:
          - img [ref=e144]
          - text: 800 x 800 PX
        - generic [ref=e150]:
          - button [ref=e151] [cursor=pointer]:
            - img [ref=e152]
          - button "100%" [ref=e155] [cursor=pointer]
          - button [ref=e156] [cursor=pointer]:
            - img [ref=e157]
        - generic [ref=e161]:
          - button [ref=e162] [cursor=pointer]:
            - img [ref=e163]
          - button [ref=e165] [cursor=pointer]:
            - img [ref=e166]
    - complementary [ref=e175]:
      - generic [ref=e176]:
        - generic [ref=e177]:
          - heading "Properties" [level=3] [ref=e178]
          - generic [ref=e179]:
            - button "Toggle Visibility" [ref=e180] [cursor=pointer]:
              - img [ref=e181]
            - button "Lock" [ref=e184] [cursor=pointer]:
              - img [ref=e185]
            - button "Group" [disabled] [ref=e188]:
              - img [ref=e189]
            - button "Duplicate" [ref=e191] [cursor=pointer]:
              - img [ref=e192]
            - button "Delete" [ref=e195] [cursor=pointer]:
              - img [ref=e196]
        - generic [ref=e199]:
          - generic [ref=e200]:
            - text: Name
            - textbox [ref=e201]: Text 2
          - generic [ref=e202]:
            - text: Position & Size
            - generic [ref=e203]:
              - generic [ref=e204]:
                - text: X
                - spinbutton [ref=e205]: "100"
              - generic [ref=e206]:
                - text: "Y"
                - spinbutton [ref=e207]: "100"
              - generic [ref=e208]:
                - text: W
                - spinbutton [ref=e209]: "300"
              - generic [ref=e210]:
                - text: H
                - spinbutton [ref=e211]: "60"
          - generic [ref=e212]:
            - generic [ref=e213]:
              - generic [ref=e214]:
                - img [ref=e215]
                - text: Dynamic Binding
              - checkbox [checked] [ref=e219]
            - textbox "e.g., headline, subtitle..." [ref=e220]: headline
          - generic [ref=e221]:
            - text: Typography
            - combobox [ref=e222]:
              - option "Noto Sans Tamil" [selected]
              - option "Noto Sans Devanagari"
              - option "Noto Sans Telugu"
              - option "Noto Sans Malayalam"
              - option "Inter"
              - option "Roboto"
              - option "Poppins"
              - option "Bebas Neue"
              - option "Oswald"
              - option "Montserrat"
            - generic [ref=e223]:
              - button [ref=e224] [cursor=pointer]:
                - img [ref=e225]
              - button [ref=e227] [cursor=pointer]:
                - img [ref=e228]
              - button [ref=e230] [cursor=pointer]:
                - img [ref=e231]
              - generic [ref=e232]:
                - textbox [ref=e233] [cursor=pointer]: "#000000"
                - generic [ref=e234]: A
            - generic [ref=e235]:
              - generic [ref=e236]:
                - generic [ref=e237]: Size
                - generic [ref=e238]: 32px
              - slider [ref=e239]: "32"
            - generic [ref=e240]:
              - generic [ref=e241]:
                - generic [ref=e242]: Line Height
                - generic [ref=e243]: "1.2"
              - slider [ref=e244]: "1.2"
            - generic [ref=e245]:
              - generic [ref=e246]:
                - generic [ref=e247]: Letter Spacing
                - generic [ref=e248]: 0px
              - slider [ref=e249]: "0"
            - generic [ref=e250]:
              - text: Text Shadow
              - combobox [ref=e251]:
                - option "None" [selected]
                - option "Small"
                - option "Medium"
                - option "Large"
            - generic [ref=e252]:
              - text: Text Stroke
              - generic [ref=e253]:
                - textbox [ref=e254] [cursor=pointer]: "#000000"
                - spinbutton [ref=e255]: "0"
          - generic [ref=e256]:
            - text: Appearance
            - generic [ref=e258]:
              - generic [ref=e259]:
                - generic [ref=e260]: Opacity
                - generic [ref=e261]: 100%
              - slider [ref=e262]: "1"
            - generic [ref=e263]:
              - generic [ref=e264]: Z-Index
              - generic [ref=e265]:
                - button [ref=e266] [cursor=pointer]:
                  - img [ref=e267]
                - button [ref=e269] [cursor=pointer]:
                  - img [ref=e270]
        - generic [ref=e272]:
          - heading "Canvas" [level=3] [ref=e273]
          - generic [ref=e274]:
            - generic [ref=e275]:
              - generic [ref=e276]:
                - paragraph [ref=e277]: Background
                - paragraph [ref=e278]: "#ffffff"
              - textbox [ref=e279] [cursor=pointer]: "#ffffff"
            - generic [ref=e280]:
              - generic [ref=e281]:
                - paragraph [ref=e282]: Format
                - paragraph [ref=e283]: 800 x 800
              - button [ref=e284] [cursor=pointer]:
                - img [ref=e285]
```

# Test source

```ts
  208 |   });
  209 | 
  210 |   test('should change canvas format to YouTube Thumbnail', async ({ page }) => {
  211 |     await page.locator('[data-testid="format-selector"]').click();
  212 |     await page.getByRole('button', { name: /youtube/i }).click();
  213 |     
  214 |     await expect(page.locator('[data-testid="canvas-dimensions"]')).toContainText('1280 x 720');
  215 |   });
  216 | });
  217 | 
  218 | test.describe('Template Builder - Export', () => {
  219 |   test.beforeEach(async ({ page }) => {
  220 |     await page.addInitScript(() => {
  221 |       window.__TEST_MODE__ = true;
  222 |     });
  223 |     await page.goto('/builder', { waitUntil: 'domcontentloaded' });
  224 |     await page.waitForSelector('canvas', { timeout: 15000 });
  225 |     await page.waitForTimeout(1000);
  226 |   });
  227 | 
  228 |   test('should open export menu', async ({ page }) => {
  229 |     await page.locator('[data-testid="export-btn"]').click();
  230 |     await expect(page.locator('[data-testid="export-menu"]')).toBeVisible();
  231 |   });
  232 | 
  233 |   test('should export as PNG', async ({ page }) => {
  234 |     const downloadPromise = page.waitForEvent('download');
  235 |     await page.locator('[data-testid="export-btn"]').click();
  236 |     await page.getByRole('button', { name: /png/i }).click();
  237 |     const download = await downloadPromise;
  238 |     expect(download.suggestedFilename()).toContain('.png');
  239 |   });
  240 | 
  241 |   test('should export as JPG', async ({ page }) => {
  242 |     const downloadPromise = page.waitForEvent('download');
  243 |     await page.locator('[data-testid="export-btn"]').click();
  244 |     await page.getByRole('button', { name: /jpg/i }).click();
  245 |     const download = await downloadPromise;
  246 |     expect(download.suggestedFilename()).toContain('.jpg');
  247 |   });
  248 | 
  249 |   test('should export as SVG', async ({ page }) => {
  250 |     const downloadPromise = page.waitForEvent('download');
  251 |     await page.locator('[data-testid="export-btn"]').click();
  252 |     await page.getByRole('button', { name: /svg/i }).click();
  253 |     const download = await downloadPromise;
  254 |     expect(download.suggestedFilename()).toContain('.svg');
  255 |   });
  256 | 
  257 |   test('should export as PDF', async ({ page }) => {
  258 |     const downloadPromise = page.waitForEvent('download');
  259 |     await page.locator('[data-testid="export-btn"]').click();
  260 |     await page.getByRole('button', { name: /pdf/i }).click();
  261 |     const download = await downloadPromise;
  262 |     expect(download.suggestedFilename()).toContain('.pdf');
  263 |   });
  264 | });
  265 | 
  266 | test.describe('Template Builder - Undo/Redo', () => {
  267 |   test.beforeEach(async ({ page }) => {
  268 |     await page.addInitScript(() => {
  269 |       window.__TEST_MODE__ = true;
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
> 308 |     await page.locator('[data-testid="undo-btn"]').click();
      |                                                    ^ Error: locator.click: Test timeout of 30000ms exceeded.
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
  370 |     await expect(canvas).toBeVisible();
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
```