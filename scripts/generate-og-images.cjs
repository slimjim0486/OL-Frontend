/**
 * Generate OG Images from HTML templates
 * Run with: node scripts/generate-og-images.js
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const TEMPLATES_DIR = path.join(__dirname, '../public/assets/images/og-templates');
const OUTPUT_DIR = path.join(__dirname, '../public/assets/images');

const pages = [
  { template: 'og-home.html', output: 'og-image-home.png' },
  { template: 'og-teacher.html', output: 'og-image-teacher.png' },
];

async function generateOGImages() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  for (const page of pages) {
    const templatePath = path.join(TEMPLATES_DIR, page.template);
    const outputPath = path.join(OUTPUT_DIR, page.output);

    console.log(`Generating ${page.output}...`);

    const browserPage = await browser.newPage();
    await browserPage.setViewport({ width: 1200, height: 630 });

    // Navigate to the HTML template
    await browserPage.goto(`file://${templatePath}`, {
      waitUntil: 'networkidle0',
    });

    // Wait a bit for fonts to load
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Take screenshot
    await browserPage.screenshot({
      path: outputPath,
      type: 'png',
      clip: { x: 0, y: 0, width: 1200, height: 630 },
    });

    console.log(`  Saved to: ${outputPath}`);
    await browserPage.close();
  }

  await browser.close();
  console.log('\nDone! OG images generated successfully.');
}

generateOGImages().catch(console.error);
