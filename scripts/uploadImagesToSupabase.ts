/**
 * Upload Images to Supabase Storage
 * 
 * This script uploads all product images from /public/assets/ to Supabase Storage.
 * It handles all restaurant folders: allbirds, bluebottle, cava, naya, peets, souvla, springbone.
 * It creates a mapping of old paths to new Supabase URLs for use in the seed script.
 * 
 * The script uses upsert mode, so it can be safely re-run to update images without
 * creating duplicates.
 * 
 * Usage:
 *   npm run upload:images
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { config } from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env.local
config({ path: path.join(__dirname, '..', '.env.local') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing environment variables!');
  console.error('   Please set VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const BUCKET_NAME = 'product-assets';
const PUBLIC_DIR = path.join(__dirname, '..', 'public', 'assets');
const OUTPUT_FILE = path.join(__dirname, 'image-url-mapping.json');

interface ImageMapping {
  [oldPath: string]: string;
}

const RESTAURANT_FOLDERS = ['allbirds', 'bluebottle', 'cava', 'naya', 'peets', 'souvla', 'springbone'];

async function ensureBucketExists(): Promise<void> {
  console.log('📦 Checking storage bucket...');
  
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  
  if (listError) {
    console.error('❌ Error listing buckets:', listError);
    throw listError;
  }

  const bucketExists = buckets?.some((b) => b.name === BUCKET_NAME);

  if (!bucketExists) {
    console.log(`📦 Creating bucket: ${BUCKET_NAME}`);
    const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
      public: true,
      fileSizeLimit: 52428800,
    });

    if (createError) {
      console.error('❌ Error creating bucket:', createError);
      throw createError;
    }
    console.log('✅ Bucket created successfully');
  } else {
    console.log('✅ Bucket already exists');
  }
}

async function uploadFile(
  filePath: string,
  destinationPath: string
): Promise<string> {
  const fileBuffer = fs.readFileSync(filePath);
  const contentType = getContentType(filePath);

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(destinationPath, fileBuffer, {
      contentType,
      cacheControl: '3600',
      upsert: true,
    });

  if (error) {
    console.error(`❌ Error uploading ${destinationPath}:`, error);
    throw error;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);

  return publicUrl;
}

function getContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const contentTypes: { [key: string]: string } = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
  };
  return contentTypes[ext] || 'application/octet-stream';
}

function getAllImageFiles(dir: string): string[] {
  const files: string[] = [];
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...getAllImageFiles(fullPath));
    } else if (stat.isFile()) {
      const ext = path.extname(item).toLowerCase();
      if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(ext)) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

function getRestaurantFromPath(filePath: string): string {
  for (const restaurant of RESTAURANT_FOLDERS) {
    if (filePath.includes(`/${restaurant}/`) || filePath.includes(`\\${restaurant}\\`)) {
      return restaurant;
    }
  }
  return 'bluebottle';
}

async function uploadAllImages(): Promise<ImageMapping> {
  console.log('🔍 Finding images in:', PUBLIC_DIR);
  
  if (!fs.existsSync(PUBLIC_DIR)) {
    console.error('❌ Public assets directory not found:', PUBLIC_DIR);
    process.exit(1);
  }

  const imageFiles = getAllImageFiles(PUBLIC_DIR);
  console.log(`📸 Found ${imageFiles.length} images to upload`);

  const mapping: ImageMapping = {};
  let uploaded = 0;
  let skipped = 0;

  for (const filePath of imageFiles) {
    const relativePath = path.relative(PUBLIC_DIR, filePath);
    const restaurant = getRestaurantFromPath(relativePath);
    const fileName = path.basename(filePath);
    const destinationPath = `${restaurant}/${fileName}`;

    const oldPath = `/assets/${relativePath.replace(/\\/g, '/')}`;

    try {
      console.log(`📤 Uploading: ${relativePath} -> ${destinationPath}`);
      const publicUrl = await uploadFile(filePath, destinationPath);
      mapping[oldPath] = publicUrl;
      uploaded++;
    } catch (error) {
      console.error(`⚠️  Skipping ${relativePath}:`, error);
      skipped++;
    }
  }

  console.log(`\n✅ Upload complete!`);
  console.log(`   Uploaded: ${uploaded}`);
  console.log(`   Skipped: ${skipped}`);

  return mapping;
}

async function main() {
  console.log('🚀 Starting image upload to Supabase Storage\n');

  try {
    await ensureBucketExists();
    const mapping = await uploadAllImages();

    console.log(`\n💾 Saving URL mapping to: ${OUTPUT_FILE}`);
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(mapping, null, 2));
    console.log('✅ Mapping saved successfully');

    console.log('\n✨ All done! You can now run the seed script.');
  } catch (error) {
    console.error('\n❌ Upload failed:', error);
    process.exit(1);
  }
}

main();

