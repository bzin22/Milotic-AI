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
  const [currentUser, setCurrentUser] = useAtom(currentUserAtom)
  
  // Prevents race condition: onAuthStateChange fires with INITIAL_SESSION event
  // at the same time we call getSession(). Without this flag, fetchUserProfile()
  // would be called twice in parallel during mount, causing duplicate queries
  // and unpredictable state updates. We skip onAuthStateChange during initial
  // load and let getSession() handle it, then enable the listener for future events.
  const initialLoadComplete = useRef(false)

  const fetchUserProfile = useCallback(async (authUser: SupabaseUser, cachedUser: User | null): Promise<User> => {
    const metadata = authUser.user_metadata || {}
    
    // If we have cached data for this user, use it immediately
    if (cachedUser && cachedUser.id === authUser.id && cachedUser.role) {
      console.log('Using cached user profile:', cachedUser.role)
      return cachedUser
    }
    
    // Fetch user's store_brand_id and role from database with 10s timeout
    const timeout = new Promise<null>((_, reject) => 
      setTimeout(() => reject(new Error('Query timeout')), 10000)
    )
    
    let userData = null
    try {
      const query = supabase
        .from('users')
        .select('store_brand_id, role')
        .eq('id', authUser.id)
        .maybeSingle()
      
      const result = await Promise.race([query, timeout])
      userData = result?.data || null
      console.log('Fetched fresh user profile from database:', userData?.role)
    } catch (error) {
      // Use defaults if query fails or times out
      console.error('Failed to fetch user data from database, using defaults', error)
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

  const updateAuthState = useCallback(async (currentSession: Session | null) => {
    setSession(currentSession)
    setUser(currentSession?.user ?? null)
    
    if (currentSession?.user) {
      try {
        const profile = await fetchUserProfile(currentSession.user, currentUser)
        setCurrentUser(profile)
      } catch {
        setCurrentUser(null)
      }
    } else {
      setCurrentUser(null)
    }
  }, [fetchUserProfile, setCurrentUser, currentUser])

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      // Skip during initial load - getSession will handle it
      if (!initialLoadComplete.current) return
      await updateAuthState(session)
    })

    // THEN check for existing session
    supabase.auth.getSession()
      .then(({ data: { session } }) => updateAuthState(session))
      .finally(() => {
        initialLoadComplete.current = true
        setLoading(false)
      })

    return () => subscription.unsubscribe()
  }, [updateAuthState])

  const signIn = async (email: string, password: string) => 
    supabase.auth.signInWithPassword({ email, password })

  const signUp = async (email: string, password: string, name: string) => 
    supabase.auth.signUp({
      email,
      password,
      options: { data: { name, role: DEFAULT_ROLE } },
    })

  const signInWithGoogle = async () => 
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/admin` },
    })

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
