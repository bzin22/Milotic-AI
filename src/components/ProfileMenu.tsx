import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAtom } from 'jotai'
import { currentUserAtom } from '../store/atoms'

const getRoleDisplayName = (role: string): string => {
  const roleMap: Record<string, string> = {
    'super-admin': 'Super Admin',
    'store-brand-admin': 'Brand Admin',
    'location-manager': 'Location Manager',
  }
  return roleMap[role] || role
}

export function ProfileMenu() {
  const [currentUser] = useAtom(currentUserAtom)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  if (!currentUser) return null

  const initials = currentUser.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsMenuOpen(true)}
      onMouseLeave={() => setIsMenuOpen(false)}
    >
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-charcoal to-black/90 text-white shadow-lg transition-transform hover:scale-105 text-sm font-medium"
        aria-label="User profile"
      >
        {initials}
      </button>

      {isMenuOpen && (
        <div className="absolute right-0 top-full pt-2 z-[9999]">
          <div className="w-64 rounded-2xl border border-black/10 bg-white shadow-xl">
            <div className="p-4 border-b border-black/10">
              <p className="font-medium text-charcoal">{currentUser.name}</p>
              <p className="text-sm text-black/60 mt-0.5">{currentUser.email}</p>
              {currentUser.role && (
                <p className="text-xs text-black/40 mt-1">
                  {getRoleDisplayName(currentUser.role)}
                </p>
              )}
            </div>
            
            <div className="p-2">
              <Link
                to="/logout"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Sign out</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

