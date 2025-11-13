# Reframe - Context-Aware Digital Advertising Platform

A modern admin dashboard for managing location-based, context-aware digital advertising campaigns with AI-powered ad generation. Reframe, built by Milotic, intelligently adapts street-level signage based on real-time weather, time of day, nearby events, and audience composition.

## Table of Contents

- [Overview](#overview)
- [Current Features](#current-features)
- [Architecture](#architecture)
- [What's Implemented vs Mocked](#whats-implemented-vs-mocked)
- [Setup & Installation](#setup--installation)
- [Tech Stack](#tech-stack)
- [Future Backend Integration](#future-backend-integration)
- [Project Structure](#project-structure)

---

## Overview

Reframe by **Milotic** is a **frontend-first platform** designed to help multi-location restaurant chains (or other retail businesses) manage adaptive digital signage displays. The platform demonstrates:

- **Multi-location management** - Manage ads across multiple restaurant locations (Blue Bottle Coffee, CAVA, Naya, and Springbone implementations included)
- **Context-aware ad targeting** - Ads automatically adapt based on weather, temperature, time of day, audience type, and nearby events
- **AI-powered ad generation** - Generate professional ad variants using OpenAI GPT-4.1-mini and Google Gemini AI for image generation
- **Real-time performance tracking** - Monitor views, scans, conversions, and engagement metrics from Raspberry Pi devices
- **Intuitive content management** - Upload products, generate variants, and deploy ads to specific locations
- **Device management** - Monitor and manage Raspberry Pi displays with real-time gaze analytics

### User Workflow

1. **View deployed ads** - See what's currently displayed at each location with live performance metrics
2. **Get AI suggestions** - AI assistant recommends optimal ads based on current context (weather, time, events)
3. **Manage content** - Upload products, generate AI variants, approve/reject variants, and deploy to locations
4. **Track performance** - Analytics dashboard showing conversion rates, top performers, and context-based insights

---

## Current Features

### ✅ Fully Implemented

#### 🎨 Landing Page
- Modern marketing site with feature highlights
- Contact form integration (Resend email API)
- Responsive design with animations
- Live preview of ad management interface

#### 🏢 Multi-Location Dashboard (`AdminDashboard`)
- Overview of all restaurant locations
- Interactive Mapbox map with location markers
- Quick stats: active variants, total scans, conversions, conversion rate
- Ad timeline showing current, next, and upcoming scheduled ads
- Location selector to drill down into specific location performance

#### 📍 Location-Specific Dashboard (`LocationDashboard`)
- Per-location performance metrics (views, scans, conversions)
- Current context display (weather, temperature, foot traffic)
- Live ad preview showing what's currently displayed
- Grid of deployed ads at the selected location
- Nearby events sidebar (sports games, concerts, markets, festivals)

#### 🎯 Variant Manager (`VariantManager`)
- View and filter ad variants by status (draft, approved, live, scheduled)
- Drag-and-drop reordering to adjust priority
- AI generation modal with:
  - Product selection
  - Custom prompt input
  - Context targeting (cold weather, lunch rush, commuters, etc.)
  - Variant count selector (1-5)
  - Preview generated variants before saving
- Individual variant cards showing:
  - Product image and ad copy
  - Target contexts (weather, time, audience, temperature ranges)
  - Performance metrics
  - Status badges

#### 📦 Asset Library (`AssetLibrary`)
- Product management with image upload
- Drag-and-drop image upload
- Search and filter (in-stock, out-of-stock)
- Edit product details (name, description, price, stock status)
- Restaurant-scoped products (only see your restaurant's products)

#### 📊 Analytics (`Analytics`)
- Line chart: Views, scans, and conversions over time
- Bar chart: Performance by weather condition
- Pie chart: Audience breakdown
- Top performing ads table with conversion rates
- Export report button (UI ready, backend pending)

#### 🗺️ Locations Map (`LocationsMap`)
- Interactive Mapbox map showing all locations
- Location cards with deployment counts and performance metrics
- Hover effects on map synchronized with location cards
- Click to navigate to location-specific dashboard

#### 🤖 AI Assistant (`AiChat`)
- Floating chat widget with Sparkles icon
- Context-aware responses based on keywords
- Integration with ad variant generation
- Quick action buttons (generate variants, upload image, show live ad, check analytics)
- Message history with timestamps

#### 🎨 UI Components
- Modern design system with Tailwind CSS
- Reusable components: buttons, cards, modals, selectors
- Toast notifications (Sonner)
- Loading states and error handling
- Keyboard shortcuts (help menu with `?`)

### 🔄 Context Simulation

The app includes a **real-time context simulator** that mimics how conditions change throughout the day:

- **Weather simulation** - Cycles between sunny, cloudy, rainy, drizzle based on time of day
- **Temperature simulation** - Realistic temperature ranges (morning: 38-42°F, afternoon: 45-50°F, etc.)
- **Time of day detection** - Automatically determines morning, lunch, afternoon, evening, night
- **Audience simulation** - Contextual audiences (morning commuters, lunch office workers, etc.)
- **Foot traffic patterns** - Simulates high/medium/low traffic based on time and events
- **Nearby events** - Static events (Knicks game, Union Square Greenmarket, etc.) with distance

**How it works**: The `useContextSimulation` hook updates context every 60 seconds, triggering the ad matching algorithm to suggest which ads should be displayed.

### 🔌 API Integrations

#### Fully Integrated
- **OpenAI API** (`openaiService.ts`)
  - ✅ Structured text generation (GPT-4.1-mini) - Generates headline, body text, CTA, and trigger conditions
  - ✅ Zod schema validation for reliable output
  - ✅ Context-aware ad copy generation
  - ✅ Custom prompt support with temperature ranges
  - ✅ Color palette suggestions for ad overlays

- **Google Gemini AI** (`geminiService.ts`)
  - ✅ Image generation (Gemini 2.5 Flash Image) - Creates ad image variations (16:9 aspect ratio)
  - ✅ Product image analysis for context-aware generation
  - ✅ Error handling with user-friendly messages

- **Mapbox GL JS**
  - ✅ Interactive maps with custom markers
  - ✅ Location hover and click interactions
  - ✅ Synchronized map/card states

- **Resend Email API**
  - ✅ Contact form submissions
  - Note: Requires backend edge function (stub included)

#### Active for Specific Features
- **Supabase Client** - Active for device management and engagement analytics; mock data used for product/location management

---

## What's Implemented vs Mocked

### ✅ Real/Functional
| Feature | Status | Notes |
|---------|--------|-------|
| AI Ad Generation | ✅ Real | Uses Google Gemini API |
| Image Upload | ✅ Real | Base64 encoding for frontend storage |
| Interactive Maps | ✅ Real | Mapbox GL JS integration |
| Context Simulation | ✅ Real | Time-based weather/audience simulation |
| State Management | ✅ Real | Jotai atoms with selectors |
| Routing | ✅ Real | React Router |
| UI Components | ✅ Real | Custom design system |
| Data Theme Switching | ✅ Real | Blue Bottle Coffee, CAVA, Naya, and Springbone datasets |

### 🎭 Mocked (Frontend Only)
| Feature | Status | What's Mocked |
|---------|--------|---------------|
| User Authentication | 🎭 Mocked | No real login flow; mock user loaded on app init |
| Database Persistence | 🎭 Mocked | All data stored in Jotai atoms (resets on refresh) |
| Product Data | 🎭 Mocked | `mockData.ts`, `mockLocationData.ts`, `cavaMockData.ts` |
| Performance Metrics | 🎭 Mocked | Static numbers; not real-time data |
| Location Deployments | 🎭 Mocked | Predefined deployments in mock data |
| Nearby Events | 🎭 Mocked | Static events with fake distances |
| AI Chat Responses | 🎭 Mocked | Keyword-based responses (not real AI conversation) |
| Analytics Time Series | 🎭 Mocked | Hardcoded chart data in `Analytics.tsx` |

### 📋 Supabase Edge Functions (Stubs)
The following edge functions exist as **stubs** but are not actively called by the frontend:

- `ai-chat/index.ts` - Keyword-based mock responses (not real AI)
- `generate-ad-variants/index.ts` - Returns mock variants (frontend uses Gemini directly)
- `send-contact-email/index.ts` - Email sending (not implemented)
- `update-context/index.ts` - Context update endpoint (not implemented)

**Why stubs?** The frontend currently uses direct API integrations (Gemini, Resend) rather than proxying through Supabase functions. These stubs can be replaced with real implementations when backend persistence is added.

---

## Architecture

### State Management (Jotai)

The app uses **Jotai** for global state with a clear separation of concerns:

**Atoms** (`src/store/atoms.ts`)
- Primitive state: users, restaurants, locations, products, ad variants, deployments, chat messages
- UI state: selected location, dashboard view, filters, search queries
- Context state: current weather, temperature, time of day, audience

**Selectors** (`src/store/selectors.ts`)
- Derived state with filtering, sorting, and aggregation
- Restaurant-scoped queries (only show data for current restaurant)
- Performance calculations (conversion rates, total views, etc.)
- Context matching (find ads that match current weather/time/audience)

### Data Flow

```
User Action
    ↓
Component/Hook
    ↓
Jotai Atom Update
    ↓
Selectors Re-compute
    ↓
Components Re-render
```

**Example: Generating Ad Variants**

1. User clicks "Generate Variants" in `VariantManager`
2. `ProductSelectorModal` opens
3. User selects product, count, optional contexts
4. `geminiService.generateAdVariantsWithGemini()` called
5. API returns new variants
6. `setAdVariants()` adds to global state
7. `filteredAdVariantsAtom` selector updates
8. Variant cards re-render with new data

### Component Hierarchy

```
App (Router)
├── LandingPage (/)
└── DashboardLayout (admin routes)
    ├── Sidebar (navigation)
    ├── DashboardHeader (location selector, auto mode toggle)
    └── Page Content
        ├── AdminDashboard (/admin)
        ├── LocationDashboard (/admin/location)
        ├── VariantManager (/admin/variants)
        ├── AssetLibrary (/admin/assets)
        ├── Analytics (/admin/analytics)
        └── LocationsMap (/admin/locations)
```

### Key Utilities

- `dataThemeManager.ts` - Switch between Blue Bottle Coffee and CAVA mock data
- `contextSimulator.ts` - Simulate real-time context changes (weather, time, audience)
- `adGeneration.ts` - Helper functions for ad variant generation (currently unused; Gemini service used directly)
- `mockLocationData.ts` - Blue Bottle Coffee mock data (3 NYC locations)
- `cavaMockData.ts` - CAVA mock data (4 NYC locations)

---

## Setup & Installation

### Prerequisites

- Node.js 18+ and npm
- Mapbox Access Token (for maps)
- Google Gemini API Key (for AI image generation)
- OpenAI API Key with Responses API access (for structured variant copy)

### Environment Variables

Create a `.env.local` file in the project root:

```env
# Required for AI ad copy generation
VITE_OPENAI_API_KEY=your_openai_api_key_here
# Optional override (defaults to gpt-4.1-mini)
VITE_OPENAI_AD_MODEL=gpt-4.1-mini

# Required for AI image generation
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Required for interactive maps
VITE_MAPBOX_ACCESS_TOKEN=your_mapbox_token_here

# Required for Supabase integration (device management, analytics)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_key
```

> 🚨 **Security note:** Never commit real API keys. Use `.env.local`, add it to `.gitignore`, and rotate credentials exposed during local testing.

**Get API Keys:**
- **Gemini API Key**: [Google AI Studio](https://aistudio.google.com/app/apikey)
- **OpenAI API Key**: [OpenAI Dashboard](https://platform.openai.com/api-keys)
- **Mapbox Token**: [Mapbox Account](https://account.mapbox.com/access-tokens/)

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development

The app will run at `http://localhost:5173` (default Vite port).

**Available Routes:**
- `/` - Landing page
- `/admin` - Main dashboard (all locations)
- `/admin/location` - Location-specific dashboard
- `/admin/locations` - Interactive locations map
- `/admin/variants` - Ad variant manager
- `/admin/assets` - Product/asset library
- `/admin/analytics` - Performance analytics
- `/admin/devices` - Raspberry Pi device manager
- `/admin/devices/:deviceId` - Device detail view
- `/admin/live-stats` - Real-time engagement statistics
- `/admin/settings` - Application settings
- `/display/:deviceId` - Fullscreen ad display (for Pi kiosk mode)

**Keyboard Shortcuts:**
- `?` - Show help menu (when implemented)
- `Escape` - Close modals

---

## Tech Stack

### Frontend
- **Framework**: React 19.1 + TypeScript 5.9
- **Build Tool**: Vite 7.1
- **Routing**: React Router 7.9
- **State Management**: Jotai 2.15
- **Styling**: Tailwind CSS 3.4
- **UI Components**: Custom design system with Radix UI primitives
- **Maps**: Mapbox GL JS 3.16
- **Charts**: Recharts 3.3
- **Drag & Drop**: @dnd-kit 6.3 / 10.0
- **Notifications**: Sonner 2.0
- **Schema Validation**: Zod 4.1

### AI & APIs
- **AI Copy Generation**: OpenAI GPT-4.1-mini (structured outputs via `zodTextFormat`)
- **AI Image Generation**: Google Gemini API (@google/genai 1.28)
- **Email**: Resend 6.4 (configured, not fully integrated)

### Backend (Active for Device Management)
- **Database**: Supabase 2.78 (active for device/engagement tracking)
- **Functions**: Supabase Edge Functions (stubs for some features)
- **Real-time**: Supabase Realtime subscriptions for live stats

---

## Raspberry Pi Device Integration

Reframe now supports Raspberry Pi 5 devices for real-time gaze analytics and ad display.

### Overview

The Pi device integration provides:
- **YOLO-nano person detection** - Detects people in front of the display
- **MobileGaze gaze estimation** - Determines if viewers are looking at the screen
- **Real-time analytics** - Sends engagement events to Supabase
- **Chromium kiosk mode** - Displays ads fullscreen with auto-reload
- **Offline support** - Buffers up to 24h of events locally
- **Real-time ad updates** - Subscribes to Supabase for instant ad changes

### Features

#### 🎯 Detection Pipeline
- **YOLO11n** - Lightweight nano model (10-15 FPS on Pi5)
- **MobileGaze** - ResNet18-based gaze estimator
- **Combined pipeline** - 3-6 FPS with both models
- **Optimizations** - TorchScript, INT8 quantization, ONNX export

#### 📊 Analytics
- **Engagement events** - impression_start, impression_end, gaze_event, heartbeat
- **Person counting** - Number of people detected per frame
- **Gaze tracking** - Number of people looking at screen
- **Dwell time** - Duration of each impression

#### 🖥️ Display Management
- **Chromium kiosk** - Fullscreen ad display
- **Media caching** - Local storage for offline operation
- **Real-time updates** - Subscribe to Supabase Realtime for instant ad changes

#### 💾 Data Management
- **Supabase integration** - Send events to cloud database
- **Offline buffering** - Store up to 24h of events locally
- **Auto-sync** - Sync queued events when connection restored
- **RLS policies** - Row-level security for data access

### Quick Start

#### 1. Setup Pi Client

```bash
cd pi-client
chmod +x install.sh
./install.sh
```

#### 2. Configure Device

Edit `pi-client/config.yaml`:
```yaml
device:
  id: "pi5-001"
  name: "Main Display"
  location_id: "your-location-id"

supabase:
  url: "https://your-project.supabase.co"
  key: "your-device-api-key"
```

#### 3. Run Supabase Migrations

```sql
-- Run migrations in Supabase SQL editor
-- supabase/migrations/001_devices.sql
-- supabase/migrations/002_engagement_events.sql
-- supabase/migrations/003_device_ads.sql
-- supabase/migrations/004_ad_stats.sql
-- supabase/migrations/005_storage_setup.sql
```

#### 4. Start Pi Client

```bash
cd pi-client
sudo systemctl enable reframe-pi
sudo systemctl start reframe-pi
```

#### 5. View Live Stats in Dashboard

Navigate to `/admin/devices` or `/admin/live-stats` to see real-time engagement metrics.

### Dashboard Pages

#### Device Manager (`/admin/devices`)
- List all registered Pi devices
- View device status (online/offline)
- See live viewer counts
- Monitor today's impressions
- Check engagement rates
- Delete devices

#### Live Stats (`/admin/live-stats`)
- Total live viewers across all devices
- Today's impressions
- Average engagement rate
- Engagement chart (hourly)
- Per-device live status

#### Device Detail (`/admin/devices/:deviceId`)
- Device information and config
- Current ad display
- Live viewer count
- Recent engagement events
- Event log (last 50 events)

#### Settings (`/admin/settings`)
- Configure API keys (OpenAI, Gemini)
- Application preferences
- API key validation
- Secure key storage (browser session only)

### Performance

Expected performance on Raspberry Pi 5:

| Configuration | FPS | CPU Usage |
|--------------|-----|-----------|
| YOLO only (320px) | 10-15 FPS | ~60% |
| YOLO + Gaze (every frame) | 3-5 FPS | ~80% |
| YOLO + Gaze (skip 1 frame) | 5-8 FPS | ~70% |

### Optimization

Improve performance with:
- **Model quantization**: `python optimize_models.py --quantize`
- **Reduce input size**: Set `input_size: 224` in config
- **Skip frames**: Set `skip_frames: 2` for every 3rd frame
- **ONNX export**: `python optimize_models.py --export-onnx`

### Architecture

```
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│  USB Camera  │ ───> │  Pi Client   │ ───> │   Supabase   │
└──────────────┘      │  - YOLO      │      │  - Events    │
                      │  - MobileGaze│      │  - Devices   │
                      │  - Kiosk     │      │  - Realtime  │
                      └──────────────┘      └──────────────┘
                             │
                             ▼
                      ┌──────────────┐
                      │  Dashboard   │
                      │  - Devices   │
                      │  - LiveStats │
                      │  - Analytics │
                      └──────────────┘
```

### Documentation

- **Pi Setup Guide**: `/pi-client/README.md`
- **API Reference**: Engagement event schema, configuration options
- **Troubleshooting**: Low FPS, connectivity issues, display problems

### Requirements

- **Hardware**: Raspberry Pi 5 (8GB RAM recommended)
- **OS**: Raspberry Pi OS (64-bit) Bookworm or later
- **Camera**: USB camera or Pi Camera Module
- **Display**: HDMI-connected display
- **Backend**: Supabase project with migrations applied

### Data Privacy

- **No raw video transmitted** - Only engagement metrics sent to cloud
- **Anonymous tracking** - No personally identifiable information
- **Local processing** - All AI runs on-device
- **Secure transmission** - HTTPS/WSS to Supabase

---

## Future Backend Integration

### What Needs to Be Implemented

To transition from a demo to a production-ready platform, the following backend features need to be added:

#### 🔐 Authentication & Authorization
- [ ] User registration and login (Supabase Auth or custom)
- [ ] Role-based access control (super-admin, restaurant-owner, staff)
- [ ] Restaurant ownership and multi-tenancy
- [ ] Session management and token refresh

#### 💾 Database Persistence (Supabase or PostgreSQL)

**Tables Needed:**
```sql
-- Core entities
users (id, email, name, role, restaurant_id, created_at)
restaurants (id, name, brand_name, logo_url, owner_id, is_active, settings, created_at)
locations (id, restaurant_id, name, address, coordinates, display_id, is_active, created_at)

-- Products and ads
products (id, restaurant_id, name, description, price, image_url, in_stock, created_at)
ad_variants (id, restaurant_id, product_id, headline, body_text, cta, image_url, triggers, status, priority, created_at)

-- Deployments and tracking
location_deployments (id, location_id, ad_variant_id, deployed_at, undeployed_at, is_active)
performance_metrics (id, deployment_id, views, scans, conversions, dwell_time, recorded_at)

-- Context and events
nearby_events (id, name, type, date, venue, description, coordinates, created_at)
context_snapshots (id, location_id, weather, temperature, time_of_day, audience, foot_traffic, recorded_at)
```

**Migrations:**
- Create Supabase migrations for all tables
- Add indexes for performance (e.g., `restaurant_id`, `location_id`, `status`)
- Set up Row Level Security (RLS) policies

#### 📡 Real-Time Features
- [ ] WebSocket connection for live metric updates
- [ ] Real-time ad deployment notifications
- [ ] Context updates streaming to dashboard

#### 🌐 API Endpoints

**Core CRUD Operations:**
- `GET /api/products` - List products (filtered by restaurant)
- `POST /api/products` - Create product with image upload
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/ad-variants` - List ad variants
- `POST /api/ad-variants/generate` - Generate variants (proxy to Gemini)
- `PUT /api/ad-variants/:id` - Update variant (approve, set priority, etc.)
- `DELETE /api/ad-variants/:id` - Delete variant

**Deployment Management:**
- `POST /api/deployments` - Deploy ad to location(s)
- `DELETE /api/deployments/:id` - Undeploy ad
- `GET /api/deployments/location/:id` - Get deployments for location

**Analytics:**
- `POST /api/metrics` - Record view/scan/conversion event
- `GET /api/analytics/location/:id` - Get performance metrics for location
- `GET /api/analytics/variant/:id` - Get performance metrics for variant
- `GET /api/analytics/export` - Export CSV report

**Context:**
- `POST /api/context/update` - Update context for location (from IoT device or API)
- `GET /api/context/current/:locationId` - Get current context
- `GET /api/events/nearby/:locationId` - Get events near location (integrate with Ticketmaster, Eventbrite, etc.)

#### 🧠 AI Enhancements
- [ ] Move Gemini API calls to backend (hide API key)
- [ ] Implement chat history persistence
- [ ] Add conversation context to AI assistant
- [ ] Train custom model on brand guidelines

#### 📤 Image Upload & Storage
- [ ] Replace base64 encoding with cloud storage (Supabase Storage, S3, Cloudinary)
- [ ] Image optimization and resizing
- [ ] CDN integration for fast delivery

#### 🔔 Notifications & Alerts
- [ ] Email notifications for ad approvals
- [ ] Slack/Discord integration for alerts
- [ ] Push notifications for mobile apps (future)

#### 🧪 Testing & Monitoring
- [ ] Backend API tests (Jest, Vitest)
- [ ] E2E tests (Playwright, Cypress)
- [ ] Error tracking (Sentry)
- [ ] Performance monitoring (New Relic, Datadog)

### Migration Path

**Phase 1: Core Persistence**
1. Set up Supabase database with schema
2. Replace mock data with real queries
3. Implement authentication
4. Add loading states and error boundaries

**Phase 2: Real-Time Features**
1. WebSocket integration for metrics
2. Context update streaming
3. Live deployment status

**Phase 3: External Integrations**
1. Weather API (OpenWeatherMap, WeatherKit)
2. Events API (Ticketmaster, Eventbrite, SeatGeek)
3. Foot traffic API (Google Places, HERE Technologies)
4. Payment gateway (Stripe) for subscriptions

**Phase 4: Hardware Integration**
1. IoT device API for digital signs (Raspberry Pi, BrightSign, etc.)
2. QR code scanning integration
3. Computer vision for dwell time tracking (optional)

---

## Project Structure

```
reframe/
├── public/                     # Static assets
│   └── assets/                 # Product images
├── src/
│   ├── components/             # React components
│   │   ├── AdTimeline.tsx      # Timeline of scheduled ads
│   │   ├── AdVariantCard.tsx   # Individual variant card
│   │   ├── AdVariantPreviewModal.tsx
│   │   ├── AiChat.tsx          # AI assistant chat widget
│   │   ├── ContactForm.tsx     # Landing page contact form
│   │   ├── DashboardHeader.tsx # Top bar with location selector
│   │   ├── DashboardLayout.tsx # Shared layout wrapper
│   │   ├── DataThemeSelector.tsx # Switch between datasets
│   │   ├── DeployedAdsGrid.tsx # Grid of deployed ads
│   │   ├── LivePreview.tsx     # Current live ad preview
│   │   ├── LocationSelector.tsx # Dropdown for locations
│   │   ├── LocationsOverview.tsx # Location cards overview
│   │   ├── MapboxMap.tsx       # Interactive Mapbox map
│   │   ├── NearbyEvents.tsx    # Events sidebar
│   │   ├── ProductCard.tsx     # Product in asset library
│   │   ├── ProductEditModal.tsx
│   │   ├── ProductSelectorModal.tsx # AI generation flow
│   │   ├── QuickStats.tsx      # Dashboard KPIs
│   │   ├── Sidebar.tsx         # Navigation sidebar
│   │   └── ui/                 # Base UI components
│   ├── data/
│   │   ├── cavaMockData.json   # CAVA locations (generated)
│   │   ├── nayaMockData.json   # Naya locations (generated)
│   │   ├── springboneMockData.json # Springbone locations (generated)
│   │   ├── souvlaMockData.json # Souvla locations (generated)
│   │   └── mockData.ts         # Legacy mock data
│   ├── hooks/
│   │   ├── useAdVariants.ts    # Ad variant CRUD operations
│   │   ├── useChat.ts          # Chat message handling
│   │   ├── useContextSimulation.ts # Real-time context updates
│   │   ├── useInitializeLocationData.ts # Load mock data
│   │   ├── useInitializeMockData.ts # Legacy initialization
│   │   ├── useKeyboardShortcuts.ts
│   │   └── useProducts.ts      # Product CRUD operations
│   ├── integrations/
│   │   └── supabase/
│   │       ├── client.ts       # Supabase client (configured, not used)
│   │       └── types.ts        # Generated types
│   ├── lib/
│   │   └── utils.ts            # Utility functions (cn, etc.)
│   ├── pages/
│   │   ├── LandingPage.tsx     # Marketing landing page
│   │   ├── AdminDashboard.tsx  # Main multi-location dashboard
│   │   ├── LocationDashboard.tsx # Single location dashboard
│   │   ├── LocationsMap.tsx    # Interactive map view
│   │   ├── VariantManager.tsx  # Ad variant approval flow
│   │   ├── AssetLibrary.tsx    # Product management
│   │   ├── Analytics.tsx       # Performance analytics
│   │   ├── DeviceManager.tsx   # Raspberry Pi device management
│   │   ├── DeviceDetail.tsx    # Individual device monitoring
│   │   ├── LiveStats.tsx       # Real-time engagement statistics
│   │   ├── Settings.tsx        # Application settings
│   │   └── AdDisplay.tsx       # Fullscreen ad display for Pi kiosk
│   ├── services/
│   │   ├── openaiService.ts    # OpenAI GPT-4.1-mini integration
│   │   └── geminiService.ts    # Google Gemini AI integration
│   ├── store/
│   │   ├── atoms.ts            # Jotai primitive atoms
│   │   └── selectors.ts        # Jotai derived atoms
│   ├── types/
│   │   └── dashboard.ts        # TypeScript types
│   ├── utils/
│   │   ├── adGeneration.ts     # Ad generation helpers
│   │   ├── cavaMockData.ts     # CAVA restaurant mock data
│   │   ├── nayaMockData.ts     # Naya restaurant mock data
│   │   ├── springboneMockData.ts # Springbone restaurant mock data
│   │   ├── souvlaMockData.ts   # Souvla restaurant mock data
│   │   ├── mockDeviceData.ts   # Raspberry Pi device mock data
│   │   ├── contextSimulator.ts # Context simulation logic
│   │   ├── dataThemeManager.ts # Dataset switching
│   │   ├── mockLocationData.ts # Blue Bottle mock data
│   │   ├── productHelpers.ts   # Product utility functions
│   │   └── downloadAdPreview.ts # Ad preview download utility
│   ├── App.tsx                 # Root component with routing
│   ├── main.tsx                # Entry point
│   └── index.css               # Global styles
├── supabase/
│   ├── config.toml             # Supabase local config
│   └── functions/              # Edge functions (stubs)
│       ├── ai-chat/
│       ├── generate-ad-variants/
│       ├── send-contact-email/
│       └── update-context/
├── scripts/                    # Data generation scripts
│   ├── buildCavaMockData.mjs   # Generate CAVA mock data
│   ├── fetchCavaLocations.mjs  # Fetch real CAVA locations
│   ├── fetchCavaMenu.mjs       # Scrape CAVA menu
│   └── prepareCavaProducts.mjs # Process CAVA products
├── .env.local                  # Environment variables (create this)
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Key Files to Understand

**State Management:**
- `src/store/atoms.ts` - All global state definitions
- `src/store/selectors.ts` - Computed values and filters

**Mock Data:**
- `src/utils/mockLocationData.ts` - Blue Bottle Coffee dataset
- `src/utils/cavaMockData.ts` - CAVA restaurant dataset
- `src/utils/nayaMockData.ts` - Naya Delights dataset
- `src/utils/springboneMockData.ts` - Springbone Kitchen dataset
- `src/utils/souvlaMockData.ts` - Souvla fast-fine Greek dataset
- `src/utils/mockDeviceData.ts` - Raspberry Pi device mock data
- `src/utils/dataThemeManager.ts` - Switch between datasets

**AI Integration:**
- `src/services/openaiService.ts` - OpenAI GPT-4.1-mini API calls for ad copy generation
- `src/services/geminiService.ts` - Google Gemini API calls for image generation

**Context Simulation:**
- `src/utils/contextSimulator.ts` - Time-based context changes

**Main Pages:**
- `src/pages/LandingPage.tsx` - Marketing landing page
- `src/pages/AdminDashboard.tsx` - Multi-location overview
- `src/pages/LocationDashboard.tsx` - Single location deep dive
- `src/pages/LocationsMap.tsx` - Interactive map view
- `src/pages/VariantManager.tsx` - Ad approval workflow
- `src/pages/AssetLibrary.tsx` - Product management
- `src/pages/Analytics.tsx` - Performance analytics
- `src/pages/DeviceManager.tsx` - Raspberry Pi device management
- `src/pages/DeviceDetail.tsx` - Individual device monitoring
- `src/pages/LiveStats.tsx` - Real-time engagement statistics
- `src/pages/Settings.tsx` - Application settings
- `src/pages/AdDisplay.tsx` - Fullscreen ad display for Pi kiosk

---

## Development Roadmap

### ✅ Phase 1: Frontend Demo (Current)
- [x] Core UI components and pages
- [x] Mock data and state management
- [x] AI ad generation (Gemini)
- [x] Context simulation
- [x] Interactive maps

### 🚧 Phase 2: Backend Integration (Next)
- [ ] Supabase database setup
- [ ] Authentication and authorization
- [ ] CRUD API endpoints
- [ ] Real performance metrics
- [ ] Image upload to cloud storage

### 📅 Phase 3: External APIs
- [ ] Weather API integration
- [ ] Events API integration
- [ ] Foot traffic estimation
- [ ] Real-time context updates

### 🔮 Phase 4: Hardware & IoT
- [ ] Digital sign API
- [ ] QR code scanning
- [ ] Computer vision analytics
- [ ] Mobile app for staff

---

## Contributing

When adding features, please:

1. **Keep mock data separate** - Use `utils/mockLocationData.ts` and `utils/cavaMockData.ts`
2. **Update selectors** - Add derived state to `store/selectors.ts` instead of computing in components
3. **Follow naming conventions** - Components in PascalCase, utilities in camelCase
4. **Add TypeScript types** - Define types in `types/dashboard.ts`
5. **Document backend needs** - Add comments like `// TODO: Replace with real API call` when using mock data

---

## License

This project is private and not licensed for public use.

---

## Contact

For questions about Reframe or backend integration, reach out to Milotic:

- Use the contact form on the landing page
- Or email `support@milotic.com` to talk with the team

---
