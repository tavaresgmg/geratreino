const puppeteer = require('puppeteer');
const path = require('path');

const BASE_URL = 'http://localhost:3000';

const pages = [
  { name: 'landing', url: '/', fullPage: true },
  { name: 'login', url: '/auth/login', fullPage: false },
  { name: 'signup', url: '/auth/sign-up', fullPage: false },
  { name: 'choose-type', url: '/auth/choose-type', fullPage: false },
  { name: 'dashboard', url: '/dashboard', fullPage: false },
  { name: 'profile', url: '/perfil', fullPage: false },
  { name: 'generate-workout', url: '/gerar-treino', fullPage: false },
  { name: 'pricing', url: '/gerar-treino/planos', fullPage: false },
  { name: 'personal-dashboard', url: '/personal/dashboard', fullPage: false },
  { name: 'about', url: '/sobre', fullPage: true },
];

async function takeScreenshots() {
  console.log('🚀 Starting screenshot capture...');
  
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 2, // For retina quality
    },
  });

  try {
    for (const pageInfo of pages) {
      console.log(`📸 Capturing ${pageInfo.name}...`);
      
      const page = await browser.newPage();
      
      // Set a nice user agent
      await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
      
      // Navigate to the page
      await page.goto(BASE_URL + pageInfo.url, {
        waitUntil: 'networkidle0',
        timeout: 30000,
      });

      // Wait a bit for animations to complete
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Handle auth pages differently
      if (pageInfo.url.includes('/dashboard') || pageInfo.url.includes('/personal')) {
        console.log(`⚠️  ${pageInfo.name} requires authentication, skipping...`);
        await page.close();
        continue;
      }

      // Take screenshot
      const screenshotPath = path.join(__dirname, '..', 'public', 'screenshots', `${pageInfo.name}.png`);
      
      await page.screenshot({
        path: screenshotPath,
        fullPage: pageInfo.fullPage,
        type: 'png',
      });

      console.log(`✅ Saved ${pageInfo.name}.png`);
      
      await page.close();
    }

    // Take some specific element screenshots
    console.log('📸 Taking component screenshots...');
    
    // Landing page hero section
    const page = await browser.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const heroElement = await page.$('.hero-section');
    if (heroElement) {
      await heroElement.screenshot({
        path: path.join(__dirname, '..', 'public', 'screenshots', 'hero-section.png'),
      });
      console.log('✅ Saved hero-section.png');
    }

    // Pricing cards
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
    const pricingElement = await page.$('#pricing');
    if (pricingElement) {
      await pricingElement.screenshot({
        path: path.join(__dirname, '..', 'public', 'screenshots', 'pricing-section.png'),
      });
      console.log('✅ Saved pricing-section.png');
    }

    await page.close();

  } catch (error) {
    console.error('❌ Error taking screenshots:', error);
  } finally {
    await browser.close();
    console.log('🎉 Screenshot capture complete!');
  }
}

// Run the script
takeScreenshots().catch(console.error);