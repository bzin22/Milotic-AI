import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { User as SupabaseUser, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../integrations/supabase/client'
import { useAtom } from 'jotai'
import { currentUserAtom } from '../store/atoms'
import type { User, UserRole } from '../types/dashboard'

interface AuthContextType {
  user: SupabaseUser | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signUp: (email: string, password: string, name: string) => Promise<{ error: AuthError | null }>
  signInWithGoogle: () => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)
const DEFAULT_ROLE: UserRole = 'store-brand-admin'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [, setCurrentUser] = useAtom(currentUserAtom)

  const extractUserProfile = useCallback((authUser: SupabaseUser | null): User | null => {
    if (!authUser) return null

    const metadata = authUser.user_metadata || {}
    
    return {
      id: authUser.id,
      name: metadata.name || authUser.email?.split('@')[0] || 'User',
      email: authUser.email || '',
      role: (metadata.role as UserRole) || DEFAULT_ROLE,
      storeBrandId: metadata.store_brand_id || undefined,
      storeBrand: undefined,
    }
  }, [])

  useEffect(() => {
    // Set up auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      
      if (currentSession?.user) {
        const profile = extractUserProfile(currentSession.user)
        setCurrentUser(profile)
      } else {
        setCurrentUser(null)
      }
    })

    // Get initial session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      
      if (currentSession?.user) {
        const profile = extractUserProfile(currentSession.user)
        setCurrentUser(profile)
      } else {
        setCurrentUser(null)
      }
      
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [extractUserProfile, setCurrentUser])

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { error }
  }

  const signUp = async (email: string, password: string, name: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role: DEFAULT_ROLE,
        },
      },
    })

    return { error }
  }

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/admin`,
      },
    })
    return { error }
  }

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setCurrentUser(null)
  }, [setCurrentUser])

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
