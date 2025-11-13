# Data Theme Switching

This document describes the data theme switching feature that allows you to toggle between different restaurant mock data sets in the application.

## Overview

The application now supports multiple restaurant themes, allowing you to switch between different mock data sets without restarting the application. This is useful for demonstrations, testing different use cases, and showcasing the platform's versatility.

## Available Themes

### 1. Blue Bottle Coffee
- **Type**: Specialty Coffee Shop
- **Products**: Artisanal coffee drinks and pastries
- **Locations**: 3 NYC locations (Madison Square Garden, Union Square, Brooklyn Heights)
- **Use Case**: Coffee shop with event-based advertising (sports games, concerts)

### 2. CAVA
- **Type**: Mediterranean Fast-Casual Restaurant
- **Products**: 15 authentic menu items including bowls, pitas, drinks, sides, and desserts
- **Locations**: 4 NYC locations (Penn Station, Wall Street, Union Square, Nolita)
- **Use Case**: Healthy fast-casual dining with lunch rush focus
- **Note**: Uses real product images and descriptions from Cava's official menu

### 3. Naya Delights
- **Type**: Rose Water Drinks & Floral Treats
- **Products**: Rose water-based beverages, floral desserts, and specialty drinks
- **Locations**: NYC locations with Middle Eastern-inspired ambiance
- **Use Case**: Unique beverage concept targeting Instagram-worthy aesthetic
- **Note**: Uses product images from Naya's official assets

### 4. Springbone Kitchen
- **Type**: Wellness-Focused Restaurant
- **Products**: Bone broth bowls, wellness bowls, and health-conscious menu items
- **Locations**: NYC locations focused on health-conscious consumers
- **Use Case**: Health and wellness brand targeting fitness enthusiasts
- **Note**: Uses product images from Springbone's official assets

### 5. Souvla
- **Type**: Fast-fine Greek Rotisserie
- **Products**: 18 core menu items (sandwiches, salads, sides, froyo) with Instagram-sourced imagery
- **Locations**: 5 San Francisco neighborhoods (Hayes Valley, Mission, NoPa, Dogpatch, Marina)
- **Use Case**: Rotisserie concept balancing lunch rushes, take-home pints, and late-night mezé
- **Note**: Product photos pulled from @souvla's public Instagram CDN links for authenticity

## How to Use

### Switching Themes

1. Look for the **Data Theme Selector** in the top-right corner of the dashboard header
2. Click on the dropdown to see all available themes
3. Select a theme to instantly switch all mock data (products, locations, ads, etc.)
4. The application will reload with the new restaurant's data

### What Changes When You Switch

When you switch themes, the following data is updated:
- **Restaurant Information**: Name, branding, colors
- **Locations**: Different store locations in NYC
- **Products**: Complete menu with items specific to that restaurant
- **Ad Variants**: Context-aware ads tailored to the restaurant's offerings
- **Events**: Nearby events relevant to the locations
- **Deployments**: Active ad deployments at each location

## Technical Details

### Architecture

The data theme system consists of:

1. **Data Theme Manager** (`src/utils/dataThemeManager.ts`)
   - Central system for managing themes
   - Provides theme configuration and data retrieval

2. **Mock Data Files**
   - `src/utils/mockLocationData.ts` - Blue Bottle Coffee data
   - `src/utils/cavaMockData.ts` - CAVA restaurant data

3. **State Management** (`src/store/atoms.ts`)
   - `dataThemeAtom` - Stores the currently selected theme

4. **Initialization Hook** (`src/hooks/useInitializeLocationData.ts`)
   - Watches for theme changes
   - Loads appropriate data based on selected theme

5. **UI Component** (`src/components/DataThemeSelector.tsx`)
   - Dropdown selector for switching themes
   - Shows theme descriptions and active state

### Adding New Themes

To add a new restaurant theme:

1. **Create a mock data file** (e.g., `src/utils/[restaurant]MockData.ts`)
   - Follow the structure of existing files
   - Include: user, restaurant, locations, products, ad variants, events, deployments
   - Export a `getAllMockData()` function

2. **Register the theme** in `src/utils/dataThemeManager.ts`
   - Add to the `DataTheme` type (e.g., `'newrestaurant'`)
   - Add configuration to `dataThemes` object with name, description, and brand color
   - Add case to `getMockDataForTheme()` function
   - Import the mock data file at the top

3. **Add product images** (optional)
   - Place images in `/public/assets/`
   - Reference them in the product data

That's it! The new theme will automatically appear in the selector.

## Data Structure

Each theme must provide the following data:

```typescript
{
  user: User;                              // Restaurant owner
  restaurant: Restaurant;                   // Restaurant info
  locations: Location[];                    // Store locations
  nearbyEvents: NearbyEvent[];             // Local events
  products: Product[];                      // Menu items
  adVariants: AdVariant[];                 // Ad campaigns
  locationDeployments: LocationDeployment[]; // Active deployments
}
```

## Notes

- Theme selection persists during the session but resets on page reload
- All data is mocked and stored locally
- Blue Bottle images use placeholder URLs from Unsplash
- CAVA images use real product photos from Cava's official CDN
- Naya images use real product photos from Naya's official assets
- Springbone images use real product photos from Springbone's official assets
- Real production data would come from an API/database
- Each theme includes devices and device ad assignments for Raspberry Pi integration testing
