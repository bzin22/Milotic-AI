#!/usr/bin/env node

import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const LOCATIONS_URL = 'https://r.jina.ai/http://cava.com/locations';
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = 'Reframe-Codex-Script/1.0 (+https://example.com)';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
    },
  });
  if (!res.ok) {
    throw new Error(`Request failed for ${url}: ${res.status} ${res.statusText}`);
  }
  return res.text();
}

function extractNewYorkAddresses(markdown) {
  const lines = markdown.split('\n');
  const addresses = [];
  let inNewYork = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line === 'New York') {
      inNewYork = true;
      continue;
    }
    if (inNewYork && line === 'North Carolina') {
      break;
    }
    if (!inNewYork) continue;

    if (line.match(/(New York, NY|Brooklyn, NY)/)) {
      addresses.push(line);
    }
  }

  return addresses;
}

function parseAddress(address) {
  const [prefix, suffix] = address.split(',');
  if (!prefix || !suffix) return null;

  const cityMatch = prefix.trim().match(/^(.*)\s+(New York|Brooklyn)$/);
  if (!cityMatch) return null;

  const street = cityMatch[1].trim();
  const city = cityMatch[2];

  const postalMatch = suffix.trim().match(/^NY\s+(\d{5})$/);
  const postalCode = postalMatch ? postalMatch[1] : undefined;

  return { street, city, postalCode };
}

async function geocode(address) {
  const parsed = parseAddress(address);
  if (!parsed) {
    console.warn(`⚠️ Unable to parse address format: ${address}`);
    return null;
  }

  const params = new URLSearchParams({
    street: parsed.street,
    city: parsed.city,
    state: 'NY',
    country: 'USA',
    format: 'json',
    limit: '1',
  });

  if (parsed.postalCode) {
    params.set('postalcode', parsed.postalCode);
  }

  const res = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
    headers: {
      'User-Agent': USER_AGENT,
    },
  });

  if (!res.ok) {
    throw new Error(`Geocode failed for ${address}: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) {
    console.warn(`⚠️ No geocode result for ${address}`);
    return null;
  }

  const { lat, lon, display_name: displayName } = data[0];
  return {
    address,
    lat: parseFloat(lat),
    lng: parseFloat(lon),
    displayName,
  };
}

function buildLocationId(index) {
  return `location-cava-nyc-${String(index + 1).padStart(2, '0')}`;
}

async function main() {
  console.log('Fetching CAVA locations page…');
  const markdown = await fetchText(LOCATIONS_URL);
  const addresses = extractNewYorkAddresses(markdown);
  console.log(`Found ${addresses.length} New York addresses`);

  const locations = [];
  for (let i = 0; i < addresses.length; i += 1) {
    const address = addresses[i];
    console.log(`→ Geocoding (${i + 1}/${addresses.length}) ${address}`);
    const result = await geocode(address);
    if (result) {
      locations.push({
        id: buildLocationId(locations.length),
        name: address.split(',')[0],
        address: result.address,
        coordinates: {
          lat: result.lat,
          lng: result.lng,
        },
      });
    }
    await sleep(1100); // respect Nominatim usage policy
  }

  const outputDir = path.join(__dirname, '..', 'tmp');
  mkdirSync(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, 'cava-nyc-locations.json');
  writeFileSync(outputPath, JSON.stringify(locations, null, 2));
  console.log(`Wrote ${locations.length} locations to ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
