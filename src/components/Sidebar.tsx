import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Image, Layers, BarChart3, Map, MapPin, Settings, Building2, Navigation, Calendar } from 'lucide-react'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'Restaurants', icon: Building2, path: '/admin/restaurants' },
  { label: 'Locations', icon: Navigation, path: '/admin/locations-manager' },
  { label: 'Events', icon: Calendar, path: '/admin/events' },
  { label: 'Locations Map', icon: Map, path: '/admin/locations' },
  { label: 'Location Dashboard', icon: MapPin, path: '/admin/location' },
  { label: 'Assets', icon: Image, path: '/admin/assets' },
  { label: 'Ads', icon: Layers, path: '/admin/variants' },
  { label: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
  { label: 'Settings', icon: Settings, path: '/admin/settings' },
]

export function Sidebar() {
  const location = useLocation()

  return (
    <aside className="relative z-20 w-20 border-r border-black/10 bg-white/90 backdrop-blur flex flex-col items-center py-6 gap-6">
      <Link to="/" className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-black text-white shadow-lg">
        <img
          src="/logo-192x192.png"
          alt="Reframe logo"
          className="h-7 w-7"
        />
      </Link>

      <nav className="flex flex-col gap-3 w-full px-3">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group relative flex h-14 w-14 items-center justify-center rounded-2xl transition-all ${
                isActive
                  ? 'bg-gradient-to-br from-charcoal to-black/90 text-white shadow-lg'
                  : 'text-black/40 hover:bg-black/5 hover:text-charcoal'
              }`}
              title={item.label}
            >
              <Icon className="h-6 w-6" />
              <span className="absolute left-full ml-3 px-3 py-1.5 bg-charcoal text-white text-sm rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg z-50">
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

