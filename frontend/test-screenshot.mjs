import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));

  await page.goto('http://localhost:3000/student/knowledge-map', { waitUntil: 'networkidle0' });
  
  const content = await page.content();
  console.log('CONTENT LENGTH:', content.length);
  
  if (content.includes('Knowledge Map')) {
    console.log('Found "Knowledge Map" in content.');
  } else {
    console.log('Did NOT find "Knowledge Map" in content.');
  }
  
  await browser.close();
})();
