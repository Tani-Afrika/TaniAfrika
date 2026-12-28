import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(rootDir, '.env.local'));
loadEnvFile(path.join(rootDir, '.env'));

const FILE_KEY = process.env.FIGMA_FILE_KEY || 'zQPq6p4mfaPpbXAB1D3sZ2';
const cliArgs = process.argv.slice(2);
const FORCE_DOWNLOAD = cliArgs.includes('--force');
const SCALE = cliArgs.includes('--2x') ? 2 : 1;
const TOKEN = process.env.FIGMA_TOKEN || cliArgs.find((arg) => !arg.startsWith('--'));

if (!TOKEN) {
  console.error('\x1b[31mError: Figma Personal Access Token is required.\x1b[0m');
  console.log('\nUsage:');
  console.log('  Set FIGMA_TOKEN in .env.local or run:');
  console.log('  node scripts/scrape-figma.mjs <YOUR_FIGMA_PERSONAL_ACCESS_TOKEN>\n');
  process.exit(1);
}

const outDir = path.join(rootDir, 'docs', 'designs');
const screensDir = path.join(outDir, 'screens');
const moverScreensDir = path.join(screensDir, 'mover');
const driverScreensDir = path.join(screensDir, 'driver');
const otherScreensDir = path.join(screensDir, 'other');
const assetsDir = path.join(outDir, 'assets');

for (const dir of [outDir, moverScreensDir, driverScreensDir, otherScreensDir, assetsDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

async function fetchWithRetry(url, options = {}, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60_000);
      const res = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeout);
      if (res.status === 429) {
        const retryAfterSec = Number(res.headers.get('retry-after')) || 15;
        const waitMs = Math.min(Math.max(retryAfterSec, 5), 120) * 1000;
        console.warn(`  ⏳ Figma rate limit (429); waiting ${Math.round(waitMs / 1000)}s before retry...`);
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        continue;
      }
      if (res.status >= 500) {
        throw new Error(`HTTP ${res.status} (${res.statusText})`);
      }
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
      }
    }
  }
  throw lastError;
}

async function apiFetch(endpoint) {
  const url = `https://api.figma.com/v1/${endpoint}`;
  const res = await fetchWithRetry(url, {
    headers: {
      'X-Figma-Token': TOKEN,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Figma API returned ${res.status} (${res.statusText}): ${body}`);
  }

  return res.json();
}

async function downloadFile(url, destPath) {
  const res = await fetchWithRetry(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.statusText}`);
  const buffer = await res.arrayBuffer();
  fs.writeFileSync(destPath, Buffer.from(buffer));
}

async function main() {
  console.log(`\n\x1b[36m=== TaniAfrika Figma Design Extractor ===\x1b[0m`);
  console.log(`File Key: ${FILE_KEY} (scale=${SCALE}x)`);
  console.log(`Fetching document tree from Figma API...\n`);

  const fileData = await apiFetch(`files/${FILE_KEY}`);
  console.log(`\x1b[32m✔ Connected to Figma successfully!\x1b[0m`);
  console.log(`Document Name: ${fileData.name}`);
  console.log(`Last Modified: ${fileData.lastModified}`);

  fs.writeFileSync(path.join(outDir, 'figma-raw.json'), JSON.stringify(fileData, null, 2));

  // 1. Extract published styles
  try {
    const stylesData = await apiFetch(`files/${FILE_KEY}/styles`);
    fs.writeFileSync(
      path.join(outDir, 'styles.json'),
      JSON.stringify(stylesData.meta?.styles || {}, null, 2)
    );
  } catch (err) {
    console.warn(`Styles fetch warning: ${err.message}`);
  }

  // 2. Discover top-level screens, colors, typography, and embedded imageRefs
  const screens = [];
  const colorMap = new Map();
  const textStyles = new Map();
  const imageRefs = new Set();

  function traverse(node, pageName = '', pathTrail = '', insideScreen = false) {
    if (!node) return;

    const box = node.absoluteBoundingBox || {};
    const width = Math.round(box.width || node.size?.x || 0);
    const height = Math.round(box.height || node.size?.y || 0);

    let flow = 'other';
    const lowerTrail = `${pathTrail}/${node.name}`.toLowerCase();
    if (lowerTrail.includes('mover') || lowerTrail.includes('client')) {
      flow = 'mover';
    } else if (lowerTrail.includes('driver')) {
      flow = 'driver';
    }

    const isCandidateScreen =
      !insideScreen &&
      (node.type === 'FRAME' || node.type === 'COMPONENT') &&
      width >= 240 &&
      width <= 1440 &&
      height >= 400 &&
      height < 5000;

    if (isCandidateScreen) {
      screens.push({
        id: node.id,
        name: node.name,
        page: pageName,
        flow,
        width,
        height,
        path: pathTrail,
      });
    }

    if (Array.isArray(node.fills)) {
      for (const fill of node.fills) {
        if (fill.type === 'SOLID' && fill.color && fill.visible !== false) {
          const r = Math.round(fill.color.r * 255);
          const g = Math.round(fill.color.g * 255);
          const b = Math.round(fill.color.b * 255);
          const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
          colorMap.set(hex, (colorMap.get(hex) || 0) + 1);
        }
        if (fill.type === 'IMAGE' && fill.imageRef && fill.visible !== false) {
          imageRefs.add(fill.imageRef);
        }
      }
    }

    if (node.type === 'TEXT' && node.style) {
      const { fontFamily, fontWeight, fontSize } = node.style;
      const key = `${fontFamily || 'Sans'} ${fontWeight || 400} ${fontSize || 14}px`;
      textStyles.set(key, (textStyles.get(key) || 0) + 1);
    }

    if (node.children) {
      const nextInsideScreen = insideScreen || isCandidateScreen;
      for (const child of node.children) {
        traverse(child, pageName, `${pathTrail}/${node.name}`, nextInsideScreen);
      }
    }
  }

  const pages = fileData.document?.children || [];
  for (const page of pages) {
    traverse(page, page.name, page.name, false);
  }

  const moverScreens = screens.filter((s) => s.flow === 'mover');
  const driverScreens = screens.filter((s) => s.flow === 'driver');
  const otherScreens = screens.filter((s) => s.flow === 'other');

  console.log(`\nIdentified (top-level screens):`);
  console.log(` - ${screens.length} total screens:`);
  console.log(`   • ${moverScreens.length} Mover/Client screens`);
  console.log(`   • ${driverScreens.length} Driver screens`);
  console.log(`   • ${otherScreens.length} Shared/Other screens`);
  console.log(` - ${colorMap.size} unique color values`);
  console.log(` - ${textStyles.size} typography variations`);
  console.log(` - ${imageRefs.size} embedded image fills`);

  const sortedColors = Array.from(colorMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([hex, count]) => ({ hex, usages: count }));

  fs.writeFileSync(path.join(outDir, 'palette.json'), JSON.stringify(sortedColors, null, 2));
  fs.writeFileSync(path.join(outDir, 'screens-catalog.json'), JSON.stringify(screens, null, 2));

  // 3. Write Markdown specs first so specs are always up to date
  const markdownReport = [
    `# TaniAfrika Figma Design Specs & Tokens`,
    ``,
    `* **File Name:** ${fileData.name}`,
    `* **File Key:** \`${FILE_KEY}\``,
    `* **Last Modified:** ${fileData.lastModified}`,
    `* **Total Top-Level Screens Identified:** ${screens.length}`,
    `  - **Mover (Client) Screens:** ${moverScreens.length}`,
    `  - **Driver Screens:** ${driverScreens.length}`,
    `  - **Other Screens:** ${otherScreens.length}`,
    ``,
    `## Top Color Palette`,
    `| Hex Code | Sample Usage Count | Role / Guess |`,
    `|---|---|---|`,
    ...sortedColors.slice(0, 16).map((c) => {
      let role = 'Neutral / Text';
      if (c.hex === '#006044' || c.hex === '#1F5F3F') role = 'Brand Primary Green';
      if (c.hex === '#7A9080') role = 'Secondary Accent Sage';
      if (c.hex === '#F7F1E5' || c.hex === '#FFF8F4' || c.hex === '#F9F9F9') role = 'Warm Background / Paper';
      if (c.hex === '#FFFFFF') role = 'Surface / Card White';
      if (c.hex === '#000000' || c.hex === '#1F1B17' || c.hex === '#2A2A28') role = 'Primary Ink / Text';
      return `| \`${c.hex}\` | ${c.usages} | ${role} |`;
    }),
    ``,
    `## Mover PWA Screens (${moverScreens.length})`,
    ...moverScreens.map((s) => `- **${s.name}** (\`${s.id}\`) — ${s.width}x${s.height}px`),
    ``,
    `## Driver Screens (${driverScreens.length})`,
    ...driverScreens.map((s) => `- **${s.name}** (\`${s.id}\`) — ${s.width}x${s.height}px`),
    ``,
    `## Common Typography`,
    ...Array.from(textStyles.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([spec, count]) => `- \`${spec}\` (${count} occurrences)`),
  ].join('\n');

  fs.writeFileSync(path.join(outDir, 'FIGMA_SPECS.md'), markdownReport);

  // 4. Download embedded image fills FIRST (fast direct URLs)
  if (imageRefs.size > 0) {
    try {
      console.log(`\nFetching embedded Figma image fills...`);
      const imagesData = await apiFetch(`files/${FILE_KEY}/images`);
      const imageMap = imagesData.meta?.images || {};
      const refs = Array.from(imageRefs);
      let downloadedAssets = 0;

      for (let i = 0; i < refs.length; i += 6) {
        const chunk = refs.slice(i, i + 6);
        const results = await Promise.allSettled(
          chunk.map(async (ref) => {
            const url = imageMap[ref];
            if (!url) return false;
            const dest = path.join(assetsDir, `${ref}.png`);
            if (!FORCE_DOWNLOAD && fs.existsSync(dest)) return false;
            await downloadFile(url, dest);
            return true;
          })
        );
        downloadedAssets += results.filter((r) => r.status === 'fulfilled' && r.value).length;
      }
      console.log(` ✔ Embedded assets synced (${downloadedAssets} newly downloaded) -> docs/designs/assets/`);
    } catch (err) {
      console.warn(`Image fills warning: ${err.message}`);
    }
  }

  // 5. Render ALL uncached top-level screens in parallel batches of 5 at 1x (fast & reliable)
  const pendingScreens = screens.filter((screen) => {
    const targetSubdir =
      screen.flow === 'mover'
        ? moverScreensDir
        : screen.flow === 'driver'
        ? driverScreensDir
        : otherScreensDir;
    const sanitizedName = screen.name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 50);
    const filename = `${sanitizedName}_${screen.id.replace(':', '-')}.png`;
    screen._destPath = path.join(targetSubdir, filename);
    return FORCE_DOWNLOAD || !fs.existsSync(screen._destPath);
  });

  console.log(`\nRendering ${pendingScreens.length} screen(s) at ${SCALE}x (${screens.length - pendingScreens.length} already cached)...`);
  const batchSize = 20;
  const totalBatches = Math.ceil(pendingScreens.length / batchSize);

  for (let i = 0; i < pendingScreens.length; i += batchSize) {
    const batchNum = Math.floor(i / batchSize) + 1;
    const batch = pendingScreens.slice(i, i + batchSize);
    const ids = batch.map((s) => s.id).join(',');
    console.log(`  → Batch ${batchNum}/${totalBatches}: requesting ${batch.length} screens...`);

    try {
      const renderRes = await apiFetch(`images/${FILE_KEY}?ids=${encodeURIComponent(ids)}&format=png&scale=${SCALE}`);
      const images = renderRes.images || {};

      for (let j = 0; j < batch.length; j += 5) {
        const chunk = batch.slice(j, j + 5);
        await Promise.allSettled(
          chunk.map(async (screen) => {
            const imgUrl = images[screen.id];
            if (!imgUrl) return false;
            await downloadFile(imgUrl, screen._destPath);
            return true;
          })
        );
      }
      const savedCount = batch.filter((s) => fs.existsSync(s._destPath)).length;
      console.log(`  ✔ Batch ${batchNum}/${totalBatches} complete (${savedCount}/${batch.length} saved)`);
      if (i + batchSize < pendingScreens.length) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    } catch (err) {
      console.warn(`  ⚠ Batch ${batchNum}/${totalBatches} warning: ${err.message}`);
    }
  }

  console.log(`\n\x1b[32m✔ Successfully extracted and rendered designs into docs/designs/\x1b[0m\n`);
}

main().catch((err) => {
  console.error('\n\x1b[31mExtraction failed:\x1b[0m', err.message);
  process.exitCode = 1;
});
