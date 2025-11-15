import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { User as SupabaseUser, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../integrations/supabase/client'
import { useAtom } from 'jotai'
import { currentUserAtom } from '../store/atoms'
import type { User } from '../types/dashboard'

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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [, setCurrentUser] = useAtom(currentUserAtom)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchUserProfile(session.user.id)
      } else {
        setCurrentUser(null)
      }
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchUserProfile(session.user.id)
      } else {
        setCurrentUser(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [setCurrentUser])

  async function fetchUserProfile(userId: string) {
    try {
      console.log('Fetching user profile for:', userId)
      
      // First, fetch just the user data (no joins to avoid circular RLS dependencies)
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (userError) {
        console.error('Error fetching user profile:', userError)
        throw userError
      }

      if (!userData) {
        console.warn('No user profile found, attempting to create it...')
        
        // Get the auth user to create a profile
        const { data: { user: authUser } } = await supabase.auth.getUser()
        
        if (authUser) {
          // Manually create the user profile if trigger didn't work
          const { data: newUserData, error: insertError } = await supabase
            .from('users')
            .insert({
              id: authUser.id,
              email: authUser.email,
              name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
              role: 'restaurant-admin'
            })
            .select()
            .single()
          
          if (insertError) {
            console.error('Error creating user profile:', insertError)
            throw insertError
          }
          
          console.log('Created user profile:', newUserData)
          
          const userProfile: User = {
            id: newUserData.id,
            name: newUserData.name,
            email: newUserData.email,
            role: newUserData.role as 'super-admin' | 'restaurant-admin' | 'location-manager',
            restaurantId: newUserData.restaurant_id || undefined,
            restaurant: undefined,
          }
          setCurrentUser(userProfile)
          return
        }
        
        // If we can't create the profile, set null and return
        setCurrentUser(null)
        return
      }

      console.log('User profile data:', userData)

      // Then fetch restaurant separately if user has one
      let restaurant = undefined
      if (userData.restaurant_id) {
        const { data: restaurantData, error: restaurantError } = await supabase
          .from('restaurants')
          .select('*')
          .eq('id', userData.restaurant_id)
          .maybeSingle()
        
        if (!restaurantError && restaurantData) {
          restaurant = restaurantData
        }
      }

      const userProfile: User = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role as 'super-admin' | 'restaurant-admin' | 'location-manager',
        restaurantId: userData.restaurant_id || undefined,
        restaurant: restaurant,
      }
      setCurrentUser(userProfile)
    } catch (error) {
      console.error('Error fetching user profile:', error)
      setCurrentUser(null)
    }
  }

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
