/**
 * Seed Supabase Database
 * 
 * This script populates the Supabase database with all 4 restaurant mock data sets.
 * It loads data from the existing mock data files and inserts them into Supabase.
 * 
 * Usage:
 *   npm run seed:supabase
 * 
 * Prerequisites:
 *   - Migrations must be applied
 *   - Images must be uploaded (npm run upload:images)
 *   - .env.local must contain VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { config } from 'dotenv';
import { randomUUID } from 'crypto';
import * as bluebottleData from '../src/utils/mockLocationData.js';
import * as springboneData from '../src/utils/springboneMockData.js';
import { normalizeMockDataSet } from '../src/utils/mockDataNormalizer.js';
import type { DashboardDataSet } from '../src/types/dashboard.js';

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

const IMAGE_MAPPING_FILE = path.join(__dirname, 'image-url-mapping.json');

interface ImageMapping {
  [oldPath: string]: string;
}

let imageMapping: ImageMapping = {};

function loadImageMapping(): void {
  if (fs.existsSync(IMAGE_MAPPING_FILE)) {
    console.log('📸 Loading image URL mapping...');
    imageMapping = JSON.parse(fs.readFileSync(IMAGE_MAPPING_FILE, 'utf-8'));
    console.log(`✅ Loaded ${Object.keys(imageMapping).length} image mappings`);
  } else {
    console.warn('⚠️  No image mapping found. Images will use original paths.');
    console.warn('   Run `npm run upload:images` first to upload images to Supabase Storage.');
  }
}

function updateImageUrl(url: string): string {
  if (imageMapping[url]) {
    return imageMapping[url];
  }
  return url;
}

async function clearDatabase(): Promise<void> {
  console.log('\n🗑️  Clearing existing data...');
  
  const tables = [
    'location_deployments',
    'ad_variants',
    'nearby_events',
    'product_assets',
    'products',
    'locations',
    'restaurants',
    'users',
  ];

  for (const table of tables) {
    const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error && error.code !== 'PGRST116') {
      console.error(`❌ Error clearing ${table}:`, error);
    } else {
      console.log(`✅ Cleared ${table}`);
    }
  }
}

async function seedDataSet(dataSet: DashboardDataSet, themeLabel: string): Promise<void> {
  console.log(`\n📦 Seeding ${themeLabel}...`);

  console.log('  → Inserting user...');
  const { data: userData, error: userError } = await supabase
    .from('users')
    .insert({
      email: dataSet.user.email,
      name: dataSet.user.name,
      role: dataSet.user.role,
      restaurant_id: null, // Will update after restaurant is created
    })
    .select()
    .single();

  if (userError) {
    console.error('❌ Error inserting user:', userError);
    throw userError;
  }
  console.log(`✅ User created: ${userData.email}`);

  console.log('  → Inserting restaurant...');
  const { data: restaurantData, error: restaurantError } = await supabase
    .from('restaurants')
    .insert({
      name: dataSet.restaurant.name,
      brand_name: dataSet.restaurant.brandName,
      logo_url: updateImageUrl(dataSet.restaurant.logoUrl),
      owner_id: userData.id,
      is_active: dataSet.restaurant.isActive,
      settings: dataSet.restaurant.settings || {},
    })
    .select()
    .single();

  if (restaurantError) {
    console.error('❌ Error inserting restaurant:', restaurantError);
    throw restaurantError;
  }
  console.log(`✅ Restaurant created: ${restaurantData.brand_name}`);

  // Update user with restaurant_id
  await supabase
    .from('users')
    .update({ restaurant_id: restaurantData.id })
    .eq('id', userData.id);

  console.log(`  → Inserting ${dataSet.locations.length} locations...`);
  const locationIdMap = new Map<string, string>();
  for (const location of dataSet.locations) {
    const { data: locationData, error: locationError } = await supabase.from('locations').insert({
      restaurant_id: restaurantData.id,
      name: location.name,
      address: location.address,
      latitude: location.coordinates.lat,
      longitude: location.coordinates.lng,
      display_id: location.displayId,
      is_active: location.isActive,
    }).select('id').single();

    if (locationError) {
      console.error(`❌ Error inserting location ${location.name}:`, locationError);
      throw locationError;
    }
    locationIdMap.set(location.id, locationData.id);
  }
  console.log(`✅ Locations created`);

  console.log(`  → Inserting ${dataSet.products.length} products...`);
  const productIdMap = new Map<string, string>();
  for (const product of dataSet.products) {
    const { data: productData, error: productError } = await supabase.from('products').insert({
      restaurant_id: restaurantData.id,
      name: product.name,
      description: product.description,
      price: product.price,
      in_stock: product.inStock,
      category: product.category || null,
      tags: product.tags || null,
    }).select('id').single();

    if (productError) {
      console.error(`❌ Error inserting product ${product.name}:`, productError);
      throw productError;
    }
    productIdMap.set(product.id, productData.id);

    for (const asset of product.assets) {
      const { error: assetError } = await supabase.from('product_assets').insert({
        product_id: productData.id,
        kind: asset.kind,
        url: updateImageUrl(asset.url),
        thumbnail_url: asset.thumbnailUrl ? updateImageUrl(asset.thumbnailUrl) : null,
        aspect_ratio: asset.aspectRatio || '4:5',
        focal_point_x: asset.focalPoint?.x || 0.5,
        focal_point_y: asset.focalPoint?.y || 0.5,
        is_primary: asset.isPrimary,
      });

      if (assetError) {
        console.error(`❌ Error inserting asset for ${product.name}:`, assetError);
        throw assetError;
      }
    }
  }
  console.log(`✅ Products and assets created`);

  console.log(`  → Inserting ${dataSet.nearbyEvents.length} nearby events...`);
  for (const event of dataSet.nearbyEvents) {
    const { error: eventError } = await supabase.from('nearby_events').insert({
      title: event.title,
      description: event.description || null,
      event_type: event.type,
      venue: event.venue,
      starts_at: event.startsAt.toISOString(),
      ends_at: event.endsAt?.toISOString() || null,
      latitude: event.location.lat,
      longitude: event.location.lng,
      distance_miles: event.distanceMiles || null,
      source: event.source || 'manual',
    });

    if (eventError) {
      console.error(`❌ Error inserting event ${event.title}:`, eventError);
      throw eventError;
    }
  }
  console.log(`✅ Nearby events created`);

  console.log(`  → Inserting ${dataSet.adVariants.length} ad variants...`);
  const variantIdMap = new Map<string, string>();
  for (const variant of dataSet.adVariants) {
    const { data: variantData, error: variantError } = await supabase.from('ad_variants').insert({
      restaurant_id: restaurantData.id,
      product_id: productIdMap.get(variant.productId) || null,
      headline: variant.headline,
      body_text: variant.bodyText,
      cta: variant.cta,
      image_url: updateImageUrl(variant.imageUrl),
      image_description: variant.imageDescription,
      background_color: variant.backgroundColor,
      font_color: variant.fontColor,
      cover_asset_id: variant.coverAssetId || null,
      triggers: variant.triggers,
      rationale: variant.rationale,
      status: variant.status,
      performance: variant.performance,
      priority: variant.priority,
      scheduled_for: variant.scheduledFor?.toISOString() || null,
    }).select('id').single();

    if (variantError) {
      console.error(`❌ Error inserting ad variant ${variant.headline}:`, variantError);
      throw variantError;
    }
    variantIdMap.set(variant.id, variantData.id);
  }
  console.log(`✅ Ad variants created`);

  console.log(`  → Inserting ${dataSet.locationDeployments.length} location deployments...`);
  for (const deployment of dataSet.locationDeployments) {
    const mappedLocationId = locationIdMap.get(deployment.locationId);
    const mappedVariantId = variantIdMap.get(deployment.adVariantId);
    
    if (!mappedLocationId || !mappedVariantId) {
      console.warn(`⚠️  Skipping deployment - missing location or variant mapping`);
      continue;
    }
    
    const { error: deploymentError } = await supabase.from('location_deployments').insert({
      location_id: mappedLocationId,
      ad_variant_id: mappedVariantId,
      deployed_at: deployment.deployedAt.toISOString(),
      undeployed_at: deployment.undeployedAt?.toISOString() || null,
      is_active: deployment.isActive,
      performance: deployment.performance,
    });

    if (deploymentError) {
      console.error(`❌ Error inserting deployment:`, deploymentError);
      throw deploymentError;
    }
  }
  console.log(`✅ Location deployments created`);

  console.log(`✅ ${themeLabel} seeded successfully!\n`);
}

async function main() {
  console.log('🚀 Starting Supabase database seeding\n');

  try {
    loadImageMapping();
    await clearDatabase();

    console.log('\n📥 Loading mock data sets...');
    
    const bluebottleNormalized = normalizeMockDataSet(bluebottleData.getAllMockData());
    console.log('  ✅ Blue Bottle data loaded');

    const springboneNormalized = normalizeMockDataSet(springboneData.getAllMockData());
    console.log('  ✅ Springbone data loaded');

    let cavaNormalized: DashboardDataSet | null = null;
    let nayaNormalized: DashboardDataSet | null = null;

    try {
      const cavaData = await import('../src/data/cavaMockData.json', { assert: { type: 'json' } });
      cavaNormalized = normalizeMockDataSet(cavaData.default);
      console.log('  ✅ CAVA data loaded');
    } catch (e) {
      console.log('  ⚠️  CAVA data not found, skipping...');
    }

    try {
      const nayaData = await import('../src/data/nayaMockData.json', { assert: { type: 'json' } });
      nayaNormalized = normalizeMockDataSet(nayaData.default);
      console.log('  ✅ Naya data loaded');
    } catch (e) {
      console.log('  ⚠️  Naya data not found, skipping...');
    }

    await seedDataSet(bluebottleNormalized, 'Blue Bottle Coffee');
    await seedDataSet(springboneNormalized, 'Springbone Kitchen');
    
    if (cavaNormalized) {
      await seedDataSet(cavaNormalized, 'CAVA');
    }
    
    if (nayaNormalized) {
      await seedDataSet(nayaNormalized, 'Naya');
    }

    console.log('✨ Database seeding complete!\n');
    console.log('📊 Summary:');
    console.log(`   - ${cavaNormalized && nayaNormalized ? '4' : '2'} restaurants`);
    console.log(`   - All products, locations, and ad variants imported`);
    console.log('\n✅ You can now start the app with: npm run dev');
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
}

main();

