#!/usr/bin/env node

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const productsPath = path.join(__dirname, '..', 'tmp', 'cava-products-normalized.json');
const locationsPath = path.join(__dirname, '..', 'tmp', 'cava-nyc-locations.json');
const outputPath = path.join(__dirname, '..', 'src', 'data', 'cavaMockData.json');

function loadJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf-8'));
}

function withDates(array, startDate) {
  const start = new Date(startDate);
  return array.map((item, index) => {
    const createdAt = new Date(start);
    createdAt.setDate(createdAt.getDate() + index);
    return {
      ...item,
      createdAt: createdAt.toISOString(),
    };
  });
}

function buildLocations(rawLocations) {
  return rawLocations.map((location, index) => ({
    id: location.id,
    storeBrandId: 'restaurant-cava-1',
    name: location.name.replace(/ New York$| Brooklyn$/i, ''),
    address: location.address,
    coordinates: location.coordinates,
    displayId: `CAVA-NYC-${String(index + 1).padStart(2, '0')}`,
    isActive: true,
    createdAt: new Date('2024-02-01T12:00:00Z').toISOString(),
  }));
}

function adjustProducts(rawProducts) {
  return rawProducts.map((product) => {
    const adjusted = { ...product };
    if (product.id === 'prod-cava-kids-pita') {
      adjusted.images = [{ 
        id: `${product.id}-img-1`, 
        url: 'https://images.ctfassets.net/kugm9fp9ib18/3XVSQZkw4cmhPYw9yEvLVj/8187cd548cc11f3602cbee6d223b5032/start-your-order_order-fulfillment-modal_summer-fall-22_220606_web.jpg?w=810&h=810&fit=fill&q=75',
        isPrimary: true 
      }];
    }
    if (product.id === 'prod-cava-still-water') {
      adjusted.inStock = false;
    }
    return adjusted;
  });
}

function buildAdVariants(productsById) {
  const now = new Date();
  const variants = [
    {
      id: 'variant-cava-power-lunch',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Power Through Your Day',
      bodyText: 'Harissa Honey Chicken Bowl — protein-packed with hummus, pickled onions, and SuperGreens.',
      cta: 'Order for quick pickup',
      productId: 'prod-cava-harissa-avocado-bowl',
      imageUrl: productsById.get('prod-cava-harissa-avocado-bowl').images[0].url,
      imageDescription: 'Harissa Honey Chicken bowl with SuperGreens and hummus',
      backgroundColor: '#c94424',
      fontColor: '#ffffff',
      triggers: {
        timeOfDay: ['lunch', 'afternoon'],
        audience: ['office-workers', 'commuters'],
        weather: ['sunny', 'cloudy'],
      },
      status: 'live',
      metrics: {
        views: 2156,
        scans: 478,
        conversions: 342,
        dwellTime: 4.8,
        lastUpdated: now.toISOString(),
      },
      priority: 10,
      createdAt: '2024-11-04T11:00:00Z',
    },
    {
      id: 'variant-cava-clix-game-night',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Knicks Night Fuel 🏀',
      bodyText: 'Clix Chicken Shawarma — stacked with tzatziki, hummus, and fire-roasted corn.',
      cta: 'Order before tip-off',
      productId: 'prod-cava-clix-chicken-shawarma-bowl',
      imageUrl: productsById.get('prod-cava-clix-chicken-shawarma-bowl').images[0].url,
      imageDescription: 'Clix Chicken Shawarma bowl with tzatziki, hummus, and fire-roasted corn',
      backgroundColor: '#8b4513',
      fontColor: '#ffffff',
      triggers: {
        timeOfDay: ['evening'],
        eventType: ['sports-game'],
        audience: ['commuters', 'tourists', 'office-workers'],
        weather: ['cloudy', 'drizzle'],
      },
      status: 'draft',
      metrics: {
        views: 0,
        scans: 0,
        conversions: 0,
        dwellTime: 0,
        lastUpdated: now.toISOString(),
      },
      priority: 10,
      createdAt: '2024-11-01T15:30:00Z',
    },
    {
      id: 'variant-cava-garlicky-noon',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Lunch in 5 Minutes',
      bodyText: 'Garlicky Chicken Shawarma with Crazy Feta and roasted corn — made for Midtown sprints.',
      cta: 'Skip the line',
      productId: 'prod-cava-garlicky-chicken-shawarma-bowl',
      imageUrl: productsById.get('prod-cava-garlicky-chicken-shawarma-bowl').images[0].url,
      imageDescription: 'Garlicky Chicken Shawarma bowl with Crazy Feta and roasted corn',
      backgroundColor: '#d4a574',
      fontColor: '#1a1a1a',
      triggers: {
        timeOfDay: ['lunch'],
        audience: ['office-workers', 'students'],
      },
      status: 'approved',
      metrics: {
        views: 2398,
        scans: 504,
        conversions: 372,
        dwellTime: 4.3,
        lastUpdated: now.toISOString(),
      },
      priority: 9,
      createdAt: '2024-11-02T16:00:00Z',
    },
    {
      id: 'variant-cava-spicy-weather',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Heat Meets Comfort 🌶️',
      bodyText: 'Spicy Lamb + Avocado bowl keeps you warm when the weather turns.',
      cta: "Order while it's hot",
      productId: 'prod-cava-spicy-lamb-avocado-bowl',
      imageUrl: productsById.get('prod-cava-spicy-lamb-avocado-bowl').images[0].url,
      imageDescription: 'Spicy Lamb and Avocado bowl with fresh ingredients',
      backgroundColor: '#8b0000',
      fontColor: '#ffffff',
      triggers: {
        weather: ['rainy', 'snowy', 'cloudy'],
        temperatureMin: 30,
        temperatureMax: 55,
        timeOfDay: ['lunch', 'evening'],
      },
      status: 'approved',
      metrics: {
        views: 1755,
        scans: 318,
        conversions: 229,
        dwellTime: 4.9,
        lastUpdated: now.toISOString(),
      },
      priority: 9,
      createdAt: '2024-11-03T13:00:00Z',
    },
    {
      id: 'variant-cava-greek-fresh',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Market-Fresh Greens',
      bodyText: 'Greek Salad with Kalamata olives, feta, and house-made tzatziki.',
      cta: 'Order for pickup',
      productId: 'prod-cava-greek-salad-bowl',
      imageUrl: productsById.get('prod-cava-greek-salad-bowl').images[0].url,
      imageDescription: 'Greek Salad bowl with Kalamata olives, feta, and house-made tzatziki',
      backgroundColor: '#228b22',
      fontColor: '#ffffff',
      triggers: {
        timeOfDay: ['afternoon'],
        weather: ['sunny'],
        audience: ['shoppers', 'office-workers'],
        eventType: ['market-day'],
      },
      status: 'approved',
      metrics: {
        views: 1421,
        scans: 276,
        conversions: 196,
        dwellTime: 4.1,
        lastUpdated: now.toISOString(),
      },
      priority: 8,
      createdAt: '2024-11-04T11:00:00Z',
    },
    {
      id: 'variant-cava-pita-crunch',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Sweet Crunch Break',
      bodyText: 'Cinnamon Sugar Pita Chips with honey dip — limited reward pricing today.',
      cta: 'Redeem 300 points',
      productId: 'prod-cava-cinnamon-sugar-pita-chips',
      imageUrl: productsById.get('prod-cava-cinnamon-sugar-pita-chips').images[0].url,
      imageDescription: 'Cinnamon Sugar Pita Chips with honey dip',
      backgroundColor: '#daa520',
      fontColor: '#1a1a1a',
      triggers: {
        timeOfDay: ['afternoon', 'evening'],
        audience: ['students', 'families'],
      },
      status: 'approved',
      metrics: {
        views: 980,
        scans: 214,
        conversions: 165,
        dwellTime: 3.2,
        lastUpdated: now.toISOString(),
      },
      priority: 7,
      createdAt: '2024-11-05T18:00:00Z',
    },
    {
      id: 'variant-cava-pineapple-refresh',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Sip Pineapple Apple Mint',
      bodyText: 'House-made juice with fresh mint — brighten the mid-day slump.',
      cta: 'Add a drink',
      productId: 'prod-cava-pineapple-apple-mint',
      imageUrl: productsById.get('prod-cava-pineapple-apple-mint').images[0].url,
      imageDescription: 'House-made Pineapple Apple Mint juice with fresh mint',
      backgroundColor: '#32cd32',
      fontColor: '#ffffff',
      triggers: {
        timeOfDay: ['afternoon'],
        weather: ['sunny', 'cloudy'],
        audience: ['office-workers', 'tourists'],
      },
      status: 'approved',
      metrics: {
        views: 1230,
        scans: 198,
        conversions: 142,
        dwellTime: 3.1,
        lastUpdated: now.toISOString(),
      },
      priority: 6,
      createdAt: '2024-11-06T14:30:00Z',
    },
    {
      id: 'variant-cava-harissa-evening',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Harissa Honey Heat',
      bodyText: 'Harissa Avocado bowl — sweet heat with creamy feta and corn.',
      cta: 'Try tonight',
      productId: 'prod-cava-harissa-avocado-bowl',
      imageUrl: productsById.get('prod-cava-harissa-avocado-bowl').images[0].url,
      imageDescription: 'Harissa Avocado bowl with sweet heat, creamy feta and corn',
      backgroundColor: '#ff4500',
      fontColor: '#ffffff',
      triggers: {
        timeOfDay: ['evening'],
        audience: ['students', 'office-workers'],
      },
      status: 'scheduled',
      metrics: {
        views: 0,
        scans: 0,
        conversions: 0,
        dwellTime: 0,
        lastUpdated: now.toISOString(),
      },
      priority: 7,
      createdAt: '2024-11-06T20:00:00Z',
      scheduledFor: new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'variant-cava-kids-family',
      storeBrandId: 'restaurant-cava-1',
      headline: 'Family Night, Sorted',
      bodyText: 'Kids Pita with sides — little handhelds, big smiles.',
      cta: 'Bundle with bowls',
      productId: 'prod-cava-kids-pita',
      imageUrl: productsById.get('prod-cava-kids-pita').images[0].url,
      imageDescription: 'Kids Pita with sides for family dining',
      backgroundColor: '#ffd700',
      fontColor: '#1a1a1a',
      triggers: {
        timeOfDay: ['evening'],
        audience: ['families'],
      },
      status: 'draft',
      metrics: {
        views: 0,
        scans: 0,
        conversions: 0,
        dwellTime: 0,
        lastUpdated: now.toISOString(),
      },
      priority: 5,
      createdAt: '2024-11-07T17:00:00Z',
    },
  ];
  return variants;
}

function buildLocationDeployments() {
  const now = Date.now();
  return [
    {
      id: 'deployment-cava-nyc-01',
      locationId: 'location-cava-nyc-01',
      adVariantId: 'variant-cava-power-lunch',
      deployedAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      isActive: true,
      performanceMetrics: {
        views: 2156,
        scans: 478,
        conversions: 342,
        lastUpdated: new Date().toISOString(),
      },
    },
    {
      id: 'deployment-cava-nyc-02',
      locationId: 'location-cava-nyc-05',
      adVariantId: 'variant-cava-garlicky-noon',
      deployedAt: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
      isActive: true,
      performanceMetrics: {
        views: 984,
        scans: 198,
        conversions: 144,
        lastUpdated: new Date().toISOString(),
      },
    },
    {
      id: 'deployment-cava-nyc-03',
      locationId: 'location-cava-nyc-10',
      adVariantId: 'variant-cava-greek-fresh',
      deployedAt: new Date(now - 4 * 60 * 60 * 1000).toISOString(),
      isActive: true,
      performanceMetrics: {
        views: 712,
        scans: 146,
        conversions: 108,
        lastUpdated: new Date().toISOString(),
      },
    },
    {
      id: 'deployment-cava-nyc-04',
      locationId: 'location-cava-nyc-14',
      adVariantId: 'variant-cava-spicy-weather',
      deployedAt: new Date(now - 7 * 60 * 60 * 1000).toISOString(),
      isActive: true,
      performanceMetrics: {
        views: 864,
        scans: 173,
        conversions: 129,
        lastUpdated: new Date().toISOString(),
      },
    },
    {
      id: 'deployment-cava-nyc-05',
      locationId: 'location-cava-nyc-09',
      adVariantId: 'variant-cava-pita-crunch',
      deployedAt: new Date(now - 6 * 60 * 60 * 1000).toISOString(),
      isActive: true,
      performanceMetrics: {
        views: 655,
        scans: 132,
        conversions: 102,
        lastUpdated: new Date().toISOString(),
      },
    },
  ];
}

function buildNearbyEvents() {
  return [
    {
      id: 'event-msg-knicks',
      name: 'Knicks vs Heat',
      type: 'sports-game',
      date: new Date('2025-11-05T23:30:00Z').toISOString(),
      venue: 'Madison Square Garden',
      description: 'NBA regular season matchup bringing heavy foot traffic to Midtown.',
      distance: 0.2,
      coordinates: {
        lat: 40.7505045,
        lng: -73.9934387,
      },
    },
    {
      id: 'event-bryant-winter',
      name: 'Bryant Park Winter Village',
      type: 'festival',
      date: new Date('2025-11-15T18:00:00Z').toISOString(),
      venue: 'Bryant Park',
      description: 'Seasonal market and ice rink drawing families and tourists.',
      distance: 0.3,
      coordinates: {
        lat: 40.7535965,
        lng: -73.9832326,
      },
    },
    {
      id: 'event-union-greenmarket',
      name: 'Union Square Greenmarket',
      type: 'market-day',
      date: new Date('2025-11-05T14:00:00Z').toISOString(),
      venue: 'Union Square',
      description: 'Local farmers and artisans attracting shoppers during lunchtime.',
      distance: 0.1,
      coordinates: {
        lat: 40.7358633,
        lng: -73.9910839,
      },
    },
    {
      id: 'event-brooklyn-concert',
      name: 'Indie Night at Brooklyn Steel',
      type: 'concert',
      date: new Date('2025-11-07T01:00:00Z').toISOString(),
      venue: 'Brooklyn Steel',
      description: 'Sold-out show boosting evening crowds in Williamsburg.',
      distance: 0.4,
      coordinates: {
        lat: 40.7191137,
        lng: -73.9388665,
      },
    },
  ];
}

function buildDataset(products, locations) {
  const productMap = new Map(products.map((product) => [product.id, product]));

  return {
    user: {
      id: 'user-owner-cava-1',
      email: 'owner@cava.com',
      name: 'Maria Rodriguez',
      role: 'restaurant-owner',
      storeBrandId: 'restaurant-cava-1',
      createdAt: '2024-01-15T09:00:00Z',
    },
    restaurant: {
      id: 'restaurant-cava-1',
      name: 'CAVA',
      brandName: 'CAVA',
      logoUrl: 'https://cava.com/images/svg/logo.svg',
      ownerId: 'user-owner-cava-1',
      isActive: true,
      createdAt: '2024-01-15T09:00:00Z',
      settings: {
        primaryColor: '#C7552A',
        timezone: 'America/New_York',
        currency: 'USD',
      },
    },
    locations,
    nearbyEvents: buildNearbyEvents(),
    products,
    adVariants: buildAdVariants(productMap),
    locationDeployments: buildLocationDeployments(),
  };
}

function main() {
  const rawProducts = loadJson(productsPath);
  const adjustedProducts = adjustProducts(rawProducts);
  const datedProducts = withDates(adjustedProducts, '2024-10-01T09:00:00Z');
  const rawLocations = loadJson(locationsPath);
  const locations = buildLocations(rawLocations);

  const dataset = buildDataset(datedProducts, locations);
  mkdirSync(path.dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify(dataset, null, 2));
  console.log(`Wrote mock dataset to ${outputPath}`);
}

main();
