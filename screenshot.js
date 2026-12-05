const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:5173');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'screenshot-light.png', fullPage: true });
  
  // Test dark mode
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'screenshot-dark.png', fullPage: true });
  
  await browser.close();
  console.log('Screenshots saved');
})();
