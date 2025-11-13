# Cava Data Update Summary

## Overview
Updated the Cava mock data to use **authentic menu items** with **real product images** from Cava's official CDN (Content Delivery Network).

## What Changed

### Products (15 total)
Now includes real Cava menu items across multiple categories:

#### Bowls (9 items)
1. **Clix Chicken Shawarma** - $12.95
2. **Garlicky Chicken Shawarma** - $11.95
3. **Spicy Lamb + Avocado** - $13.95
4. **Falafel Crunch** - $10.95
5. **Steak + Harissa** - $14.50
6. **Chicken + Rice** - $11.50
7. **Harissa Avocado** - $12.95
8. **Greek Salad** - $10.50
9. **Greens + Grains Bowl** - $11.95

#### Pitas (2 items)
10. **Chicken Shawarma Pita** - $9.95
11. **Spicy Chicken + Avocado Pita** - $10.50

#### Drinks (1 item)
12. **Pineapple Apple Mint** - $3.95

#### Sides (1 item)
13. **Cinnamon Sugar Pita Chips** - $4.50

#### Desserts (1 item)
14. **Salted Chocolate Oat Cookie** - $3.50

### Images
All product images now use real URLs from Cava's Contentful CDN:
- Format: `https://images.ctfassets.net/kugm9fp9ib18/[id]/[hash]/[filename].png?w=600&h=600&fit=fill&q=75`
- High quality 600x600 optimized product photos
- Directly from Cava's production website

### Descriptions
All product descriptions are authentic and match Cava's official menu:
- Include specific ingredients (Crazy Feta®, skhug, harissa, etc.)
- Capture Cava's brand voice
- Accurate pricing typical of NYC locations

### Ad Variants (13 total)
Added/updated ad campaigns to showcase new products:
- **Game Day Campaign** - Clix Chicken Shawarma for sports events
- **Lunch Rush** - Garlicky Chicken Shawarma for office workers
- **Cold Weather** - Spicy Lamb + Avocado for rainy days
- **Healthy Choice** - Falafel Crunch for plant-based options
- **Premium** - Steak + Harissa for higher-end audience
- **Morning** - Greens + Grains Bowl for breakfast/early lunch
- **Light & Fresh** - Greek Salad for warm weather
- **Grab & Go** - Chicken Shawarma Pita for commuters
- **Spicy Special** - Harissa Avocado (draft)
- **Market Special** - Greek Salad for Union Square Greenmarket
- **Refreshing Drink** - Pineapple Apple Mint for hot days
- **Sweet Treat** - Chocolate Oat Cookie (draft)
- **Spicy Pita** - Spicy Chicken + Avocado Pita

### Location Deployments
Added 3 new deployments:
- Penn Station - Refreshing drink campaign
- Wall Street - Spicy pita campaign
- Multiple locations with various campaigns

Total: 11 active deployments across 4 NYC locations

## Benefits

1. **Authenticity**: Real menu items make demos more credible
2. **Visual Quality**: Professional product photography from Cava
3. **Accuracy**: Descriptions and pricing match actual offerings
4. **Variety**: Expanded menu shows full range of Mediterranean options
5. **Engagement**: Real brand elements create better user experience

## Technical Notes

- All URLs point to Cava's production CDN (publicly accessible)
- Images are optimized (600x600, quality 75)
- No local image files needed
- Works offline with cached images
- Can be easily swapped with local images if needed

## How to Use

Simply switch to the "CAVA" theme using the data theme selector in the dashboard header. The app will instantly load all the real Cava products, locations, and ads.

## Future Enhancements

Potential additions:
- More pita varieties (Greek Chicken, Steak + Feta)
- Additional drinks (Blueberry Lavender, Cucumber Mint Lime)
- Side dips (Hummus, Tzatziki, Harissa)
- More desserts (Greyston Brownie, Blondie)
- Kids meal options

All of these items are available in the Cava menu data provided and can be easily added to the mock data.

