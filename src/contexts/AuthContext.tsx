import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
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
  
  // Prevents race condition: onAuthStateChange fires with INITIAL_SESSION event
  // at the same time we call getSession(). Without this flag, fetchUserProfile()
  // would be called twice in parallel during mount, causing duplicate queries
  // and unpredictable state updates. We skip onAuthStateChange during initial
  // load and let getSession() handle it, then enable the listener for future events.
  const initialLoadComplete = useRef(false)

  const fetchUserProfile = useCallback(async (authUser: SupabaseUser): Promise<User> => {
    const metadata = authUser.user_metadata || {}
    
    // Fetch user's store_brand_id from database with timeout
    const timeoutPromise = new Promise<null>((_, reject) => 
      setTimeout(() => reject(new Error('Query timeout')), 2000)
    )
    
    const queryPromise = supabase
      .from('users')
      .select('store_brand_id, role')
      .eq('id', authUser.id)
      .maybeSingle()
    
    let userData = null
    try {
      const result = await Promise.race([queryPromise, timeoutPromise])
      userData = result?.data || null
    } catch (error) {
      console.warn('Failed to fetch user data from database, using defaults:', error)
    }
    
    return {
      id: authUser.id,
      name: metadata.name || authUser.email?.split('@')[0] || 'User',
      email: authUser.email || '',
      role: (userData?.role as UserRole) || DEFAULT_ROLE,
      storeBrandId: userData?.store_brand_id || undefined,
      storeBrand: undefined,
    }
  }, [])

  useEffect(() => {
    // Set up auth state listener FIRST
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, currentSession) => {
      console.log('[AuthContext] Auth state changed:', _event)
      
      // Skip during initial load - getSession will handle it
      if (!initialLoadComplete.current) {
        console.log('[AuthContext] Skipping auth state change during initial load')
        return
      }
      
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      
      if (currentSession?.user) {
        try {
          const profile = await fetchUserProfile(currentSession.user)
          setCurrentUser(profile)
        } catch (error) {
          console.error('Error fetching user profile in auth state change:', error)
          setCurrentUser(null)
        }
      } else {
        setCurrentUser(null)
      }
    })

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      console.log('[AuthContext] Initial session check:', currentSession?.user?.email)
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      
      if (currentSession?.user) {
        try {
          const profile = await fetchUserProfile(currentSession.user)
          setCurrentUser(profile)
        } catch (error) {
          console.error('Error fetching user profile:', error)
          setCurrentUser(null)
        }
      } else {
        setCurrentUser(null)
      }
      
      initialLoadComplete.current = true
      setLoading(false)
    }).catch((error) => {
      console.error('Error getting session:', error)
      setCurrentUser(null)
      initialLoadComplete.current = true
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [fetchUserProfile, setCurrentUser])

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
