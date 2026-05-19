# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: template-builder.spec.js >> Template Builder - Typography >> should toggle bold text
- Location: tests\template-builder.spec.js:142:3

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected substring: "bg-rose-50"
Received string:    "p-2.5 rounded-lg border transition-all border-neutral-100 dark:border-neutral-800"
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
          - paragraph [ref=e79]: Text Presets
          - button "Heading" [ref=e80] [cursor=pointer]:
            - paragraph [ref=e81]: Heading
          - button "Subheading" [ref=e82] [cursor=pointer]:
            - paragraph [ref=e83]: Subheading
          - button "Body Text" [ref=e84] [cursor=pointer]:
            - paragraph [ref=e85]: Body Text
          - button "Caption" [ref=e86] [cursor=pointer]:
            - paragraph [ref=e87]: Caption
        - paragraph [ref=e89]: Layers
        - generic [ref=e91] [cursor=pointer]:
          - img [ref=e93]
          - generic [ref=e95]: Heading
          - button "Hide" [ref=e96]:
            - img [ref=e97]
          - button "Lock" [ref=e100]:
            - img [ref=e101]
          - button [ref=e104]:
            - img [ref=e105]
    - main [ref=e108]:
      - generic [ref=e109]:
        - generic [ref=e110]:
          - img [ref=e111]
          - text: 800 x 800 PX
        - generic [ref=e117]:
          - button [ref=e118] [cursor=pointer]:
            - img [ref=e119]
          - button "100%" [ref=e122] [cursor=pointer]
          - button [ref=e123] [cursor=pointer]:
            - img [ref=e124]
        - generic [ref=e128]:
          - button [ref=e129] [cursor=pointer]:
            - img [ref=e130]
          - button [ref=e132] [cursor=pointer]:
            - img [ref=e133]
    - complementary [ref=e142]:
      - generic [ref=e143]:
        - generic [ref=e144]:
          - heading "Properties" [level=3] [ref=e145]
          - generic [ref=e146]:
            - button "Toggle Visibility" [ref=e147] [cursor=pointer]:
              - img [ref=e148]
            - button "Lock" [ref=e151] [cursor=pointer]:
              - img [ref=e152]
            - button "Group" [disabled] [ref=e155]:
              - img [ref=e156]
            - button "Duplicate" [ref=e158] [cursor=pointer]:
              - img [ref=e159]
            - button "Delete" [ref=e162] [cursor=pointer]:
              - img [ref=e163]
        - generic [ref=e166]:
          - generic [ref=e167]:
            - text: Name
            - textbox [ref=e168]: Heading
          - generic [ref=e169]:
            - text: Position & Size
            - generic [ref=e170]:
              - generic [ref=e171]:
                - text: X
                - spinbutton [ref=e172]: "100"
              - generic [ref=e173]:
                - text: "Y"
                - spinbutton [ref=e174]: "100"
              - generic [ref=e175]:
                - text: W
                - spinbutton [ref=e176]: "400"
              - generic [ref=e177]:
                - text: H
                - spinbutton [ref=e178]: "72"
          - generic [ref=e180]:
            - generic [ref=e181]:
              - img [ref=e182]
              - text: Dynamic Binding
            - checkbox [ref=e186]
          - generic [ref=e187]:
            - text: Typography
            - combobox [ref=e188]:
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
            - generic [ref=e189]:
              - button [active] [ref=e190] [cursor=pointer]:
                - img [ref=e191]
              - button [ref=e193] [cursor=pointer]:
                - img [ref=e194]
              - button [ref=e196] [cursor=pointer]:
                - img [ref=e197]
              - generic [ref=e198]:
                - textbox [ref=e199] [cursor=pointer]: "#000000"
                - generic [ref=e200]: A
            - generic [ref=e201]:
              - generic [ref=e202]:
                - generic [ref=e203]: Size
                - generic [ref=e204]: 48px
              - slider [ref=e205]: "48"
            - generic [ref=e206]:
              - generic [ref=e207]:
                - generic [ref=e208]: Line Height
                - generic [ref=e209]: "1.2"
              - slider [ref=e210]: "1.2"
            - generic [ref=e211]:
              - generic [ref=e212]:
                - generic [ref=e213]: Letter Spacing
                - generic [ref=e214]: 0px
              - slider [ref=e215]: "0"
            - generic [ref=e216]:
              - text: Text Shadow
              - combobox [ref=e217]:
                - option "None" [selected]
                - option "Small"
                - option "Medium"
                - option "Large"
            - generic [ref=e218]:
              - text: Text Stroke
              - generic [ref=e219]:
                - textbox [ref=e220] [cursor=pointer]: "#000000"
                - spinbutton [ref=e221]: "0"
          - generic [ref=e222]:
            - text: Appearance
            - generic [ref=e224]:
              - generic [ref=e225]:
                - generic [ref=e226]: Opacity
                - generic [ref=e227]: 100%
              - slider [ref=e228]: "1"
            - generic [ref=e229]:
              - generic [ref=e230]: Z-Index
              - generic [ref=e231]:
                - button [ref=e232] [cursor=pointer]:
                  - img [ref=e233]
                - button [ref=e235] [cursor=pointer]:
                  - img [ref=e236]
        - generic [ref=e238]:
          - heading "Canvas" [level=3] [ref=e239]
          - generic [ref=e240]:
            - generic [ref=e241]:
              - generic [ref=e242]:
                - paragraph [ref=e243]: Background
                - paragraph [ref=e244]: "#ffffff"
              - textbox [ref=e245] [cursor=pointer]: "#ffffff"
            - generic [ref=e246]:
              - generic [ref=e247]:
                - paragraph [ref=e248]: Format
                - paragraph [ref=e249]: 800 x 800
              - button [ref=e250] [cursor=pointer]:
                - img [ref=e251]
```

# Test source

```ts
  67  |     const fileChooser = await fileChooserPromise;
  68  |     await fileChooser.setFiles({
  69  |       name: 'test-image.png',
  70  |       mimeType: 'image/png',
  71  |       buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  72  |     });
  73  |     
  74  |     await expect(page.locator('[data-testid="layer-item"]')).toHaveCount(1);
  75  |     
  76  |     await page.locator('[data-testid="layer-item"]').first().click();
  77  |     
  78  |     const widthInput = page.locator('[data-testid="width-input"]');
  79  |     const heightInput = page.locator('[data-testid="height-input"]');
  80  |     
  81  |     await widthInput.fill('400');
  82  |     await heightInput.fill('300');
  83  |     
  84  |     await expect(widthInput).toHaveValue('400');
  85  |     await expect(heightInput).toHaveValue('300');
  86  |   });
  87  | 
  88  |   test('should update canvas when image dimensions change', async ({ page }) => {
  89  |     await page.locator('[data-testid="elements-tab"]').click();
  90  |     
  91  |     const fileChooserPromise = page.waitForEvent('filechooser');
  92  |     await page.getByRole('button', { name: /upload image/i }).click();
  93  |     const fileChooser = await fileChooserPromise;
  94  |     await fileChooser.setFiles({
  95  |       name: 'test-image.png',
  96  |       mimeType: 'image/png',
  97  |       buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  98  |     });
  99  |     
  100 |     await page.locator('[data-testid="layer-item"]').first().click();
  101 |     
  102 |     await page.locator('[data-testid="width-input"]').fill('600');
  103 |     await page.locator('[data-testid="height-input"]').fill('400');
  104 |     
  105 |     // Use first() to avoid strict mode violation
  106 |     await expect(page.locator('canvas').first()).toBeVisible();
  107 |   });
  108 | });
  109 | 
  110 | test.describe('Template Builder - Typography', () => {
  111 |   test.beforeEach(async ({ page }) => {
  112 |     await page.addInitScript(() => {
  113 |       window.__TEST_MODE__ = true;
  114 |     });
  115 |     await page.goto('/builder', { waitUntil: 'domcontentloaded' });
  116 |     await page.waitForSelector('canvas', { timeout: 15000 });
  117 |     await page.waitForTimeout(1000);
  118 |   });
  119 | 
  120 |   test('should change text color', async ({ page }) => {
  121 |     await page.locator('[data-testid="text-tab"]').click();
  122 |     await page.getByRole('button', { name: /heading/i }).first().click();
  123 |     
  124 |     await page.locator('[data-testid="layer-item"]').first().click();
  125 |     await page.locator('[data-testid="text-color-picker"]').fill('#ff0000');
  126 |     
  127 |     const colorValue = await page.locator('[data-testid="text-color-picker"]').inputValue();
  128 |     expect(colorValue.toLowerCase()).toBe('#ff0000');
  129 |   });
  130 | 
  131 |   test('should change font size', async ({ page }) => {
  132 |     await page.locator('[data-testid="text-tab"]').click();
  133 |     await page.getByRole('button', { name: /heading/i }).first().click();
  134 |     
  135 |     await page.locator('[data-testid="layer-item"]').first().click();
  136 |     await page.locator('[data-testid="font-size-slider"]').fill('64');
  137 |     
  138 |     const sizeDisplay = await page.locator('[data-testid="font-size-display"]').textContent();
  139 |     expect(sizeDisplay).toContain('64');
  140 |   });
  141 | 
  142 |   test('should toggle bold text', async ({ page }) => {
  143 |     await page.locator('[data-testid="text-tab"]').click();
  144 |     await page.getByRole('button', { name: /heading/i }).first().click();
  145 |     
  146 |     // Wait for layer to be added
  147 |     await page.waitForSelector('[data-testid="layer-item"]', { timeout: 5000 });
  148 |     
  149 |     // Click on the layer to select it
  150 |     await page.locator('[data-testid="layer-item"]').first().click();
  151 |     
  152 |     // Wait for properties panel to show
  153 |     await page.waitForSelector('[data-testid="bold-btn"]', { timeout: 5000 });
  154 |     
  155 |     // Wait for canvas sync
  156 |     await page.waitForTimeout(1000);
  157 |     
  158 |     // Click bold button
  159 |     await page.locator('[data-testid="bold-btn"]').click();
  160 |     
  161 |     // Wait for the class to update
  162 |     await page.waitForTimeout(1000);
  163 |     
  164 |     // Check that bold is active
  165 |     const boldBtn = page.locator('[data-testid="bold-btn"]');
  166 |     const className = await boldBtn.getAttribute('class');
> 167 |     expect(className).toContain('bg-rose-50');
      |                       ^ Error: expect(received).toContain(expected) // indexOf
  168 |   });
  169 | 
  170 |   test('should adjust line height', async ({ page }) => {
  171 |     await page.locator('[data-testid="text-tab"]').click();
  172 |     await page.getByRole('button', { name: /heading/i }).first().click();
  173 |     
  174 |     await page.locator('[data-testid="layer-item"]').first().click();
  175 |     await page.locator('[data-testid="line-height-slider"]').fill('2');
  176 |     
  177 |     const lineHeightDisplay = await page.locator('[data-testid="line-height-display"]').textContent();
  178 |     expect(lineHeightDisplay).toContain('2');
  179 |   });
  180 | 
  181 |   test('should adjust letter spacing', async ({ page }) => {
  182 |     await page.locator('[data-testid="text-tab"]').click();
  183 |     await page.getByRole('button', { name: /heading/i }).first().click();
  184 |     
  185 |     await page.locator('[data-testid="layer-item"]').first().click();
  186 |     await page.locator('[data-testid="letter-spacing-slider"]').fill('10');
  187 |     
  188 |     const spacingDisplay = await page.locator('[data-testid="letter-spacing-display"]').textContent();
  189 |     expect(spacingDisplay).toContain('10');
  190 |   });
  191 | });
  192 | 
  193 | test.describe('Template Builder - Canvas Format', () => {
  194 |   test.beforeEach(async ({ page }) => {
  195 |     await page.addInitScript(() => {
  196 |       window.__TEST_MODE__ = true;
  197 |     });
  198 |     await page.goto('/builder', { waitUntil: 'domcontentloaded' });
  199 |     await page.waitForSelector('canvas', { timeout: 15000 });
  200 |     await page.waitForTimeout(1000);
  201 |   });
  202 | 
  203 |   test('should change canvas format to Instagram Story', async ({ page }) => {
  204 |     await page.locator('[data-testid="format-selector"]').click();
  205 |     await page.getByRole('button', { name: /story/i }).click();
  206 |     
  207 |     await expect(page.locator('[data-testid="canvas-dimensions"]')).toContainText('1080 x 1920');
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
```