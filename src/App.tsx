import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Provider as JotaiProvider } from 'jotai'
import { Toaster } from 'sonner'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { LandingPage } from './pages/LandingPage'
import { Login } from './pages/Login'
import { SignUp } from './pages/SignUp'
import { RestaurantOnboarding } from './pages/RestaurantOnboarding'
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
import { SignOut } from './pages/SignOut'
import { NotFound } from './pages/NotFound'

function App() {
  return (
    <JotaiProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/logout" element={<SignOut />} />
            <Route path="/onboarding" element={<ProtectedRoute><RestaurantOnboarding /></ProtectedRoute>} />
            
            {/* Protected admin routes */}
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/restaurants" element={<ProtectedRoute><RestaurantManager /></ProtectedRoute>} />
            <Route path="/admin/locations-manager" element={<ProtectedRoute><LocationManager /></ProtectedRoute>} />
            <Route path="/admin/events" element={<ProtectedRoute><EventManager /></ProtectedRoute>} />
            <Route path="/admin/assets" element={<ProtectedRoute><AssetLibrary /></ProtectedRoute>} />
            <Route path="/admin/variants" element={<ProtectedRoute><VariantManager /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
            <Route path="/admin/locations" element={<ProtectedRoute><LocationsMap /></ProtectedRoute>} />
            <Route path="/admin/location" element={<ProtectedRoute><LocationDashboard /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/admin/devices" element={<ProtectedRoute><DeviceManager /></ProtectedRoute>} />
            <Route path="/admin/devices/:deviceId" element={<ProtectedRoute><DeviceDetail /></ProtectedRoute>} />
            <Route path="/admin/live-stats" element={<ProtectedRoute><LiveStats /></ProtectedRoute>} />
            
            {/* Fullscreen ad display for Pi kiosk mode - not protected */}
            <Route path="/display/:deviceId" element={<AdDisplay />} />
            
            {/* 404 catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster position="top-right" richColors />
        </BrowserRouter>
      </AuthProvider>
    </JotaiProvider>
  )
}

export default App
