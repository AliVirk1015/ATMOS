import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));

  // Set local storage or cookies to mimic signed-in state? 
  // Wait, the user said "I have signed in using google". 
  // The session is stored in cookies. Puppeteer won't have the cookies unless we copy them.
  // We can just visit the page and see if it redirects or fails.
  await page.goto('http://localhost:3000/student/knowledge-map');
  
  await new Promise(r => setTimeout(r, 5000));
  await page.screenshot({ path: 'screenshot.png' });
  console.log('Screenshot saved to screenshot.png');
  
  await browser.close();
})();
