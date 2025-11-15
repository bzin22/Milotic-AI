import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Image, Layers, BarChart3, Map, MapPin, Settings, Building2, Navigation, Calendar, LogOut } from 'lucide-react'
import { useAtom } from 'jotai'
import { currentUserAtom } from '../store/atoms'

// Common tabs visible to all users
const commonNavItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'Location Dashboard', icon: MapPin, path: '/admin/location' },
  { label: 'Locations Map', icon: Map, path: '/admin/locations' },
  { label: 'Assets', icon: Image, path: '/admin/assets' },
  { label: 'Ads', icon: Layers, path: '/admin/variants' },
  { label: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
  { label: 'Settings', icon: Settings, path: '/admin/settings' },
]

// Super admin only tabs
const superAdminNavItems = [
  { label: 'Restaurants', icon: Building2, path: '/admin/restaurants' },
  { label: 'Locations', icon: Navigation, path: '/admin/locations-manager' },
  { label: 'Events', icon: Calendar, path: '/admin/events' },
]

export function Sidebar() {
  const location = useLocation()
  const [currentUser] = useAtom(currentUserAtom)
  const isSuperAdmin = currentUser?.role === 'super-admin'

  const renderNavItem = (item: { label: string; icon: any; path: string }) => {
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
  }

  return (
    <aside className="relative z-20 w-20 border-r border-black/10 bg-white/90 backdrop-blur flex flex-col items-center py-6 gap-6">
      <Link to="/" className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-black text-white shadow-lg">
        <img
          src="/logo-192x192.png"
          alt="Reframe logo"
          className="h-7 w-7"
        />
      </Link>

      <nav className="flex flex-col gap-3 w-full px-3 flex-1">
        {/* Common navigation items */}
        {commonNavItems.map(renderNavItem)}
        
        {/* Separator for super admin section */}
        {isSuperAdmin && (
          <div className="relative py-2 my-1">
            <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-black/20 to-transparent" />
          </div>
        )}
        
        {/* Super admin only navigation items */}
        {isSuperAdmin && superAdminNavItems.map(renderNavItem)}
      </nav>

      {/* User info and sign out button */}
      <div className="w-full px-3 flex flex-col gap-3 border-t border-black/10 pt-4">
        {currentUser && (
          <div className="group relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-charcoal text-xs font-medium">
            {currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            <span className="absolute left-full ml-3 px-3 py-1.5 bg-charcoal text-white text-sm rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg z-50">
              {currentUser.name}<br/>
              <span className="text-xs text-gray-400">{currentUser.email}</span>
            </span>
          </div>
        )}
        
        <Link
          to="/logout"
          className="group relative flex h-14 w-14 items-center justify-center rounded-2xl text-red-500 hover:bg-red-50 transition-all"
          title="Sign out"
        >
          <LogOut className="h-6 w-6" />
          <span className="absolute left-full ml-3 px-3 py-1.5 bg-charcoal text-white text-sm rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg z-50">
            Sign out
          </span>
        </Link>
      </div>
    </aside>
  )
}
