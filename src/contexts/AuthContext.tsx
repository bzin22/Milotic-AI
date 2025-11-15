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
      console.log('🔍 [AuthContext] Fetching user profile for:', userId)
      
      // Add timeout to prevent hanging on RLS policy issues
      const timeoutMs = 10000; // 10 second timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('User profile query timed out after 10 seconds')), timeoutMs);
      });
      
      // First, fetch just the user data (no joins to avoid circular RLS dependencies)
      const queryPromise = supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      
      let userData: any = null;
      let userError: any = null;
      
      try {
        const result = await Promise.race([
          queryPromise,
          timeoutPromise
        ]) as Awaited<typeof queryPromise>;
        userData = result.data;
        userError = result.error;
      } catch (error: any) {
        console.error('❌ [AuthContext] Query timeout or error:', error.message)
        console.warn('⚠️ [AuthContext] Unable to fetch user profile due to timeout/error')
        console.warn('⚠️ [AuthContext] This likely means RLS policies are blocking or hanging')
        console.warn('⚠️ [AuthContext] User may need to be created in database first')
        
        // Set a minimal user profile to allow the app to function
        // The user will need to sign out and back in to fix this
        setCurrentUser(null);
        setLoading(false);
        return;
      }

      if (userError) {
        console.error('❌ [AuthContext] Error fetching user profile:', userError)
        console.error('❌ [AuthContext] Error code:', userError.code)
        console.error('❌ [AuthContext] Error details:', userError.details)
        throw userError
      }

      if (!userData) {
        console.warn('⚠️ [AuthContext] No user profile found, attempting to create it...')
        
        // Get the auth user to create a profile
        const { data: { user: authUser } } = await supabase.auth.getUser()
        
        if (authUser) {
          console.log('🔍 [AuthContext] Creating new user profile for:', authUser.email)
          
          // Manually create the user profile if trigger didn't work
          const { data: newUserData, error: insertError } = await supabase
            .from('users')
            .insert({
              id: authUser.id,
              email: authUser.email,
              name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
              role: DEFAULT_ROLE
            })
            .select()
            .single()
          
          if (insertError) {
            console.error('❌ [AuthContext] Error creating user profile:', insertError)
            throw insertError
          }
          
          console.log('✅ [AuthContext] Created user profile:', {
            id: newUserData.id,
            email: newUserData.email,
            role: newUserData.role,
            store_brand_id: newUserData.store_brand_id,
            restaurant_id: newUserData.restaurant_id,
          })
          
          const userProfile: User = {
            id: newUserData.id,
            name: newUserData.name,
            email: newUserData.email,
            role: newUserData.role as UserRole,
            storeBrandId: newUserData.store_brand_id || newUserData.restaurant_id || undefined,
            storeBrand: undefined,
            restaurantId: newUserData.store_brand_id || newUserData.restaurant_id || undefined,
            restaurant: undefined,
          }
          
          console.log('✅ [AuthContext] Set current user:', {
            id: userProfile.id,
            email: userProfile.email,
            role: userProfile.role,
          })
          
          setCurrentUser(userProfile)
          return
        }
        
        // If we can't create the profile, set null and return
        console.warn('⚠️ [AuthContext] Could not create user profile, setting currentUser to null')
        setCurrentUser(null)
        return
      }

      console.log('✅ [AuthContext] User profile data:', {
        id: userData.id,
        email: userData.email,
        role: userData.role,
        store_brand_id: userData.store_brand_id,
        restaurant_id: userData.restaurant_id,
      })

      // Test get_user_role() function to verify RLS policy check
      const { data: roleTest, error: roleError } = await supabase.rpc('get_user_role')
      console.log('🔍 [AuthContext] get_user_role() test:', roleTest)
      if (roleError) {
        console.error('❌ [AuthContext] get_user_role() error:', roleError)
      }

      // Then fetch store brand separately if user has one
      const normalizedStoreBrandId = userData.store_brand_id || userData.restaurant_id || null
      let storeBrandRecord = undefined
      if (normalizedStoreBrandId) {
        console.log('🔍 [AuthContext] Fetching store brand:', normalizedStoreBrandId)
        const { data: storeBrandData, error: storeBrandError } = await supabase
          .from('store_brands')
          .select('*')
          .eq('id', normalizedStoreBrandId)
          .maybeSingle()

        if (storeBrandError) {
          console.error('❌ [AuthContext] Error fetching store brand:', storeBrandError)
        } else if (storeBrandData) {
          storeBrandRecord = storeBrandData
          console.log('✅ [AuthContext] Loaded store brand:', storeBrandData.brand_name)
        }

        // Fallback to legacy restaurants table if needed
        if (!storeBrandRecord && userData.restaurant_id) {
          console.log('🔁 [AuthContext] Falling back to restaurants table for:', userData.restaurant_id)
          const { data: restaurantData, error: restaurantError } = await supabase
            .from('restaurants')
            .select('*')
            .eq('id', userData.restaurant_id)
            .maybeSingle()

          if (restaurantError) {
            console.error('❌ [AuthContext] Error fetching legacy restaurant:', restaurantError)
          } else if (restaurantData) {
            storeBrandRecord = restaurantData
            console.log('✅ [AuthContext] Loaded legacy restaurant:', restaurantData.brand_name)
          }
        }
      }

      const userProfile: User = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role as UserRole,
        storeBrandId: normalizedStoreBrandId || undefined,
        storeBrand: storeBrandRecord || undefined,
        restaurantId: normalizedStoreBrandId || undefined,
        restaurant: storeBrandRecord || undefined,
      }
      
      console.log('✅ [AuthContext] Set current user with role:', userProfile.role)
      setCurrentUser(userProfile)
    } catch (error) {
      console.error('❌ [AuthContext] Error in fetchUserProfile:', error)
      console.error('❌ [AuthContext] Full error details:', JSON.stringify(error, null, 2))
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
