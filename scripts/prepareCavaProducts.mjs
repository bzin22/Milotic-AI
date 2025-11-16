#!/usr/bin/env node

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputPath = path.join(__dirname, '..', 'tmp', 'cava-menu-items.json');
const outputPath = path.join(__dirname, '..', 'tmp', 'cava-products-normalized.json');

const baseDate = new Date('2024-10-01T09:00:00Z');

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function normalizeProduct(product, index) {
  const createdAt = addDays(baseDate, index);
  return {
    id: product.id,
    storeBrandId: 'restaurant-cava-1',
    name: product.name,
    description: product.description,
    price: Number(product.price.toFixed(2)),
    images: [{ id: `${product.id}-img-1`, url: product.imageUrl, isPrimary: true }],
    inStock: true,
    createdAt: createdAt.toISOString(),
    category: product.category,
    calories: product.calories,
  };
}

function main() {
  const raw = JSON.parse(readFileSync(inputPath, 'utf-8'));
  const normalized = raw.map(normalizeProduct);

  mkdirSync(path.dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify(normalized, null, 2));
  console.log(`Wrote ${normalized.length} products to ${outputPath}`);
}

main();

