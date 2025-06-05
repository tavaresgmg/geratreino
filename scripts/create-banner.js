const puppeteer = require('puppeteer');
const path = require('path');

async function createBanner() {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  // Set viewport for banner
  await page.setViewport({
    width: 1200,
    height: 630, // Standard OG image size
    deviceScaleFactor: 2,
  });

  // Create HTML content for banner
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap" rel="stylesheet">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Inter', sans-serif;
          width: 1200px;
          height: 630px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }
        .pattern {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          opacity: 0.1;
          background-image: 
            repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.5) 35px, rgba(255,255,255,.5) 70px);
        }
        .container {
          text-align: center;
          color: white;
          z-index: 10;
          padding: 60px;
        }
        .logo {
          font-size: 80px;
          font-weight: 900;
          margin-bottom: 20px;
          text-shadow: 0 4px 20px rgba(0,0,0,0.3);
        }
        .tagline {
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 30px;
          opacity: 0.95;
        }
        .subtitle {
          font-size: 24px;
          font-weight: 400;
          opacity: 0.85;
          line-height: 1.5;
        }
        .tech-stack {
          position: absolute;
          bottom: 40px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 20px;
          opacity: 0.7;
        }
        .tech {
          background: rgba(255,255,255,0.2);
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
        }
      </style>
    </head>
    <body>
      <div class="pattern"></div>
      <div class="container">
        <h1 class="logo">🏋️ GeraTreino</h1>
        <p class="tagline">AI-Powered Workout Generator</p>
        <p class="subtitle">Revolucionando o fitness brasileiro<br>com inteligência artificial</p>
      </div>
      <div class="tech-stack">
        <span class="tech">Next.js</span>
        <span class="tech">TypeScript</span>
        <span class="tech">Supabase</span>
        <span class="tech">OpenAI</span>
        <span class="tech">Stripe</span>
      </div>
    </body>
    </html>
  `;

  await page.setContent(html);
  await page.screenshot({
    path: path.join(__dirname, '..', 'public', 'images', 'banner.png'),
  });

  await browser.close();
  console.log('✅ Banner created successfully!');
}

createBanner().catch(console.error);