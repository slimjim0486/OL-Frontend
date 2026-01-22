/**
 * Generate a zoom-in GIF focusing on the Templates section in the teacher sidebar
 *
 * Prerequisites:
 * - Have the frontend running locally (npm run dev)
 * - Be logged in as a teacher in your browser (the script will use existing session)
 *
 * Usage:
 *   node scripts/generate-templates-zoom-gif.js
 *
 * Or with custom options:
 *   node scripts/generate-templates-zoom-gif.js --port=5173 --duration=2000 --frames=30
 */

import puppeteer from 'puppeteer';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse command line arguments
const args = process.argv.slice(2).reduce((acc, arg) => {
  const [key, value] = arg.replace('--', '').split('=');
  acc[key] = value;
  return acc;
}, {});

const CONFIG = {
  port: parseInt(args.port) || 5173,
  url: args.url || null, // Will be constructed from port if not provided
  frames: parseInt(args.frames) || 40, // Number of frames for smooth animation
  width: 1440,
  height: 900,
  outputDir: path.join(__dirname, '../marketing-assets'),
  tempDir: path.join(__dirname, '../.temp-frames'),
  outputFile: 'templates-zoom.gif',
  fps: 20,
  // Zoom configuration
  startScale: 1,
  endScale: 3.5,
  // Target: Templates nav item (3rd item in Main section of sidebar)
  // We'll find it dynamically
};

async function ensureDirectories() {
  if (!fs.existsSync(CONFIG.outputDir)) {
    fs.mkdirSync(CONFIG.outputDir, { recursive: true });
  }
  if (fs.existsSync(CONFIG.tempDir)) {
    fs.rmSync(CONFIG.tempDir, { recursive: true });
  }
  fs.mkdirSync(CONFIG.tempDir, { recursive: true });
}

function easeInOutCubic(t) {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

async function captureZoomFrames(page) {
  console.log('🔍 Looking for Templates nav item...');

  // Wait for sidebar to be fully loaded
  await page.waitForSelector('.teacher-sidebar', { timeout: 30000 });

  // Extra wait for animations to complete
  await new Promise(r => setTimeout(r, 1000));

  // Find the Templates nav item - it has the Layout icon and "Templates" text
  const templatesItem = await page.evaluate(() => {
    // Find all nav items in the sidebar
    const navItems = document.querySelectorAll('.teacher-nav-item');
    for (const item of navItems) {
      if (item.textContent.includes('Templates')) {
        const rect = item.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          width: rect.width,
          height: rect.height,
          found: true
        };
      }
    }
    return { found: false };
  });

  if (!templatesItem.found) {
    console.error('❌ Could not find Templates nav item. Make sure the sidebar is visible.');
    console.log('   Trying to find any nav items for debugging...');

    const navItems = await page.evaluate(() => {
      const items = document.querySelectorAll('.teacher-nav-item');
      return Array.from(items).map(item => item.textContent.trim());
    });
    console.log('   Found nav items:', navItems);
    throw new Error('Templates nav item not found');
  }

  console.log(`✅ Found Templates at (${templatesItem.x.toFixed(0)}, ${templatesItem.y.toFixed(0)})`);

  // Calculate zoom center point (the Templates item)
  const zoomCenterX = templatesItem.x;
  const zoomCenterY = templatesItem.y;

  console.log(`📸 Capturing ${CONFIG.frames} frames...`);

  for (let i = 0; i < CONFIG.frames; i++) {
    const progress = i / (CONFIG.frames - 1);
    const easedProgress = easeInOutCubic(progress);
    const scale = CONFIG.startScale + (CONFIG.endScale - CONFIG.startScale) * easedProgress;

    // Calculate transform origin to keep Templates centered
    const originX = (zoomCenterX / CONFIG.width) * 100;
    const originY = (zoomCenterY / CONFIG.height) * 100;

    // Apply zoom transform to the body
    await page.evaluate(({ scale, originX, originY }) => {
      document.body.style.transformOrigin = `${originX}% ${originY}%`;
      document.body.style.transform = `scale(${scale})`;
    }, { scale, originX, originY });

    // Small delay for render
    await new Promise(r => setTimeout(r, 30));

    // Capture frame
    const framePath = path.join(CONFIG.tempDir, `frame-${String(i).padStart(4, '0')}.png`);
    await page.screenshot({ path: framePath, type: 'png' });

    process.stdout.write(`\r   Frame ${i + 1}/${CONFIG.frames}`);
  }

  console.log('\n✅ All frames captured');

  // Reset transform
  await page.evaluate(() => {
    document.body.style.transform = '';
    document.body.style.transformOrigin = '';
  });
}

async function createGif() {
  console.log('🎬 Creating GIF with ffmpeg...');

  const inputPattern = path.join(CONFIG.tempDir, 'frame-%04d.png');
  const outputPath = path.join(CONFIG.outputDir, CONFIG.outputFile);

  // Create high-quality GIF with palette optimization
  const paletteCmd = `ffmpeg -y -i "${inputPattern}" -vf "fps=${CONFIG.fps},scale=${CONFIG.width}:-1:flags=lanczos,palettegen=stats_mode=diff" "${CONFIG.tempDir}/palette.png"`;
  const gifCmd = `ffmpeg -y -i "${inputPattern}" -i "${CONFIG.tempDir}/palette.png" -lavfi "fps=${CONFIG.fps},scale=${CONFIG.width}:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3" "${outputPath}"`;

  try {
    console.log('   Generating palette...');
    execSync(paletteCmd, { stdio: 'pipe' });

    console.log('   Encoding GIF...');
    execSync(gifCmd, { stdio: 'pipe' });

    console.log(`✅ GIF created: ${outputPath}`);

    // Get file size
    const stats = fs.statSync(outputPath);
    const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
    console.log(`   Size: ${sizeMB} MB`);

    return outputPath;
  } catch (error) {
    console.error('❌ ffmpeg error:', error.message);
    throw error;
  }
}

async function cleanup() {
  if (fs.existsSync(CONFIG.tempDir)) {
    fs.rmSync(CONFIG.tempDir, { recursive: true });
    console.log('🧹 Cleaned up temp files');
  }
}

async function main() {
  const url = CONFIG.url || `http://localhost:${CONFIG.port}/en/teacher/dashboard`;

  console.log('🚀 Generating Templates zoom GIF');
  console.log(`   URL: ${url}`);
  console.log(`   Frames: ${CONFIG.frames}`);
  console.log(`   Resolution: ${CONFIG.width}x${CONFIG.height}`);
  console.log('');

  await ensureDirectories();

  let browser;
  try {
    console.log('🌐 Launching browser...');
    browser = await puppeteer.launch({
      headless: false, // Show browser so you can log in if needed
      defaultViewport: {
        width: CONFIG.width,
        height: CONFIG.height,
      },
      args: ['--window-size=1440,900'],
    });

    const page = await browser.newPage();

    console.log(`📄 Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    // Check if we're on the login page
    const isLoginPage = await page.evaluate(() => {
      return window.location.pathname.includes('login');
    });

    if (isLoginPage) {
      console.log('\n⚠️  You need to log in first!');
      console.log('   Please log in to the teacher portal in the browser window.');
      console.log('   The script will continue automatically once you reach the dashboard.\n');

      // Wait for the sidebar to appear (indicates successful login and dashboard load)
      await page.waitForSelector('.teacher-sidebar', {
        timeout: 120000, // 2 minutes to log in
        visible: true
      });

      console.log('✅ Login detected, dashboard loaded');

      // Give it extra time to fully render
      await new Promise(r => setTimeout(r, 3000));
    }

    // Make sure sidebar is expanded (not collapsed)
    const isCollapsed = await page.evaluate(() => {
      const sidebar = document.querySelector('.teacher-sidebar');
      return sidebar && sidebar.offsetWidth < 200;
    });

    if (isCollapsed) {
      console.log('📐 Expanding sidebar...');
      // Click the expand button
      await page.click('.teacher-sidebar button:last-child');
      await new Promise(r => setTimeout(r, 500));
    }

    // Capture zoom frames
    await captureZoomFrames(page);

    // Create GIF
    const outputPath = await createGif();

    // Cleanup
    await cleanup();

    console.log('\n🎉 Done! Your GIF is ready at:');
    console.log(`   ${outputPath}`);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    await cleanup();
    process.exit(1);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

main();
