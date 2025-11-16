import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useAtomValue } from 'jotai'
import { currentUserAtom } from '../store/atoms'

interface ProtectedRouteProps {
  children: ReactNode
  requireStoreBrand?: boolean
}

export function ProtectedRoute({ children, requireStoreBrand = true }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const currentUser = useAtomValue(currentUserAtom)
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-amber-500 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
          <p className="mt-4 text-charcoal/60">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Skip storeBrand check for onboarding page and super-admins
  const isOnboardingPage = location.pathname === '/onboarding'
  const isSuperAdmin = currentUser?.role === 'super-admin'
  
  if (requireStoreBrand && !isOnboardingPage && !isSuperAdmin && !currentUser?.storeBrandId) {
    console.log('Redirecting to onboarding page because user does not have a store brand', currentUser)
    return <Navigate to="/onboarding" replace />
  }

  return <>{children}</>
}

