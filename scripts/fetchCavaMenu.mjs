#!/usr/bin/env node

import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const MENU_URL = 'https://r.jina.ai/https://cava.com/menu';
const PROXY_PREFIX = 'https://r.jina.ai/';

const sectionNameMap = {
  bowls: 'Bowls',
  pitas: 'Pitas',
  'kids-meal': 'Kids Meal',
  drinks: 'Drinks',
  sides: 'Sides',
  desserts: 'Desserts',
};

const defaultPriceByCategory = {
  Bowls: 12.45,
  Pitas: 10.95,
  'Kids Meal': 7.95,
  Drinks: 3.45,
  Sides: 3.75,
  Desserts: 3.95,
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function fetchText(url, timeoutMs = 120000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Reframe-Codex-Script/1.0 (+https://example.com)',
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Request failed for ${url}: ${res.status} ${res.statusText}`);
    }
    return res.text();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`Request timeout for ${url}`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function slugifyUrl(url) {
  const parts = url.split('/');
  const slug = parts[parts.length - 1] || parts[parts.length - 2];
  return slug.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
}

function createProductId(slug) {
  return `prod-cava-${slug}`;
}

function parseMenu(markdown) {
  const lines = markdown.split('\n');
  const items = [];
  let currentCategory = 'Bowls';

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;

    const sectionMatch = line.match(/\[Back to menu navigation\]\([^\)]+menu-section-button-([^)]+)\)/);
    if (sectionMatch) {
      const sectionKey = sectionMatch[1];
      currentCategory = sectionNameMap[sectionKey] ?? currentCategory;
      continue;
    }

    const itemMatch = line.match(/^### \[(.+?)\]\((https?:\/\/[^\s)]+)\)/);
    if (itemMatch) {
      const name = itemMatch[1].trim();
      const url = itemMatch[2];

      let calories = '';
      let description = '';
      let j = i + 1;

      while (j < lines.length) {
        const candidate = lines[j].trim();
        j += 1;

        if (!candidate) continue;
        if (!calories) {
          calories = candidate;
          continue;
        }

        description = candidate;
        break;
      }

      items.push({
        name,
        url,
        slug: slugifyUrl(url),
        category: currentCategory,
        calories,
        description,
      });
    }
  }

  return items;
}

function extractImageUrl(markdown) {
  const imageRegex = /!\[[^\]]*?\]\((https:\/\/images\.ctfassets\.net[^)]*)\)/g;
  let match;
  while ((match = imageRegex.exec(markdown)) !== null) {
    const candidate = match[1];
    // Ignore marketing / generic images by favoring product-sized assets
    if (candidate.includes('web.jpg') || candidate.includes('web.png') || candidate.includes('_web.')) {
      return candidate;
    }
    if (candidate.includes('?w=')) {
      return candidate;
    }
  }
  return null;
}

async function fetchWithRetry(url, attempts = 3, timeoutMs = 45000) {
  let lastError = null;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fetchText(url, timeoutMs);
    } catch (error) {
      lastError = error;
      console.warn(`  · Attempt ${attempt} failed for ${url}: ${error.message}`);
      if (attempt < attempts) {
        await sleep(500);
      }
    }
  }
  throw lastError;
}

async function enrichItem(item, index) {
  try {
    const detailMarkdown = await fetchWithRetry(`${PROXY_PREFIX}${item.url}`);
    const imageUrl = extractImageUrl(detailMarkdown);
    return {
      ...item,
      imageUrl,
      price: defaultPriceByCategory[item.category] ?? 0,
      sortOrder: index + 1,
    };
  } catch (error) {
    console.error(`Failed to fetch detail for ${item.name}:`, error.message);
    return {
      ...item,
      imageUrl: null,
      price: defaultPriceByCategory[item.category] ?? 0,
      sortOrder: index + 1,
    };
  }
}

async function main() {
  console.log('Fetching CAVA menu…');
  const menuMarkdown = await fetchText(MENU_URL, 180000);
  const rawItems = parseMenu(menuMarkdown);

  console.log(`Found ${rawItems.length} menu entries. Enriching with detail pages…`);
  const enrichedItems = [];
  for (let i = 0; i < rawItems.length; i += 1) {
    const item = rawItems[i];
    console.log(`→ (${i + 1}/${rawItems.length}) ${item.name}`);
    const enriched = await enrichItem(item, i);
    enrichedItems.push(enriched);
    // Be polite to upstream services
    await sleep(250);
  }

  const normalized = enrichedItems.map((item) => ({
    id: createProductId(item.slug),
    name: item.name,
    slug: item.slug,
    category: item.category,
    calories: item.calories,
    description: item.description,
    imageUrl: item.imageUrl,
    price: item.price,
  }));

  const outputDir = path.join(__dirname, '..', 'tmp');
  mkdirSync(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, 'cava-menu-items.json');
  writeFileSync(outputPath, JSON.stringify(normalized, null, 2));
  console.log(`Wrote ${normalized.length} items to ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
