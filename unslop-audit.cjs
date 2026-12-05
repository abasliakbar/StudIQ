const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  const views = ['dashboard', 'tasks', 'calendar', 'subjects'];
  
  for (const view of views) {
    await page.goto('http://localhost:5000');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);
    
    if (view !== 'dashboard') {
      await page.click(`button:has-text("${view.charAt(0).toUpperCase() + view.slice(1)}")`);
      await page.waitForTimeout(500);
    }
    
    await page.screenshot({ path: `unslop-${view}-light.png`, fullPage: true });
    
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `unslop-${view}-dark.png`, fullPage: true });
    
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForTimeout(300);
  }
  
  await browser.close();
  console.log('Screenshots saved for all views');
})();
