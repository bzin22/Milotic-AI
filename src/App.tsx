import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Provider as JotaiProvider } from 'jotai'
import { Toaster } from 'sonner'
import { LandingPage } from './pages/LandingPage'
import { AdminDashboard } from './pages/AdminDashboard'
import { AssetLibrary } from './pages/AssetLibrary'
import { VariantManager } from './pages/VariantManager'
import { Analytics } from './pages/Analytics'
import { LocationsMap } from './pages/LocationsMap'
import { LocationDashboard } from './pages/LocationDashboard'
import { Settings } from './pages/Settings'
import { RestaurantManager } from './pages/RestaurantManager'
import { LocationManager } from './pages/LocationManager'
import { EventManager } from './pages/EventManager'
import DeviceManager from './pages/DeviceManager'
import DeviceDetail from './pages/DeviceDetail'
import LiveStats from './pages/LiveStats'
import AdDisplay from './pages/AdDisplay'

function App() {
  return (
    <JotaiProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/restaurants" element={<RestaurantManager />} />
          <Route path="/admin/locations-manager" element={<LocationManager />} />
          <Route path="/admin/events" element={<EventManager />} />
          <Route path="/admin/assets" element={<AssetLibrary />} />
          <Route path="/admin/variants" element={<VariantManager />} />
          <Route path="/admin/analytics" element={<Analytics />} />
          <Route path="/admin/locations" element={<LocationsMap />} />
          <Route path="/admin/location" element={<LocationDashboard />} />
          <Route path="/admin/settings" element={<Settings />} />
          <Route path="/admin/devices" element={<DeviceManager />} />
          <Route path="/admin/devices/:deviceId" element={<DeviceDetail />} />
          <Route path="/admin/live-stats" element={<LiveStats />} />
          {/* Fullscreen ad display for Pi kiosk mode */}
          <Route path="/display/:deviceId" element={<AdDisplay />} />
        </Routes>
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </JotaiProvider>
  )
}

export default App
