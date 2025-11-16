import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, MapPin, Phone, Globe } from 'lucide-react'
import { toast } from 'sonner'
import { useAtom, useAtomValue } from 'jotai'

import { supabase } from '../integrations/supabase/client'
import { useAuth } from '../contexts/AuthContext'
import { currentUserAtom } from '../store/atoms'
import { Button } from '../components/ui/button'
import type { StoreBrand, User } from '../types/dashboard'
import type { Database } from '../integrations/supabase/types'

export function StoreBrandOnboarding() {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useAuth()
  const currentUser = useAtomValue(currentUserAtom)
  const [, setCurrentUser] = useAtom(currentUserAtom)
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!user) return

    setIsLoading(true)

    try {
      // DEBUG: Log current auth state
      console.log('🔍 DEBUG: Starting store brand creation')
      console.log('🔍 Auth user:', { id: user.id, email: user.email })
      
      // DEBUG: Check user profile in database
      const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
      
      console.log('🔍 User profile from DB:', userProfile)
      if (profileError) console.error('🔍 Profile fetch error:', profileError)
      
      // DEBUG: Test get_user_role() function
      const { data: roleTest, error: roleError } = await supabase
        .rpc('get_user_role' as never)
      
      console.log('🔍 get_user_role() result:', roleTest)
      if (roleError) console.error('🔍 get_user_role() error:', roleError)

      const contactDetails = {
        ...(address ? { address } : {}),
        ...(phone ? { phone } : {}),
        ...(website ? { website } : {}),
      }

      const storeBrandPayload = {
        p_owner_id: user.id,
        p_name: name,
        p_brand_name: name,
        p_logo_url: null,
        p_settings: Object.keys(contactDetails).length > 0 ? { contact: contactDetails } : null,
      }

      console.log('🔍 Attempting to create store brand via RPC:', storeBrandPayload)

      const { data: storeBrand, error: storeBrandError } = await supabase
        .rpc('create_store_brand_with_owner' as never, storeBrandPayload as never)
        .single<Database['public']['Tables']['store_brands']['Row']>()

      console.log('🔍 RPC result:', { data: storeBrand, error: storeBrandError })

      if (storeBrandError) throw storeBrandError

      const normalizedStoreBrand: StoreBrand = {
        id: storeBrand.id,
        name: storeBrand.name,
        brandName: storeBrand.brand_name,
        logoUrl: storeBrand.logo_url || '',
        ownerId: storeBrand.owner_id || '',
        isActive: storeBrand.is_active ?? true,
        createdAt: new Date(storeBrand.created_at ?? Date.now()),
        settings: (storeBrand.settings as StoreBrand['settings']) || undefined,
      }

      // Update local user state
      const updatedUser: User = currentUser
        ? {
            ...currentUser,
            storeBrandId: normalizedStoreBrand.id,
            storeBrand: normalizedStoreBrand,
          }
        : {
            id: user.id,
            email: user.email ?? '',
            name: (user.user_metadata?.name as string) ?? user.email ?? 'User',
            role: 'store-brand-admin',
            storeBrandId: normalizedStoreBrand.id,
            storeBrand: normalizedStoreBrand,
          }
      setCurrentUser(updatedUser)

      toast.success('Store brand created successfully!')
      navigate('/admin')
    } catch (error) {
      console.error('❌ Error creating store brand:', error)
      console.error('❌ Error details:', JSON.stringify(error, null, 2))
      
      // More detailed error message
      if (error && typeof error === 'object' && 'code' in error) {
        const err = error as { code: string; message: string }
        if (err.code === '42501') {
          console.error('❌ RLS POLICY VIOLATION - Check:')
          console.error('   1. User role in database')
          console.error('   2. get_user_role() function is working')
          console.error('   3. Store brand RPC (create_store_brand_with_owner) is callable for your role')
        }
        toast.error(`Error: ${err.message}`)
      } else {
        toast.error('Failed to create store brand. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8f9fb] text-charcoal">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-amber/30 blur-[140px]" />
        <div className="absolute right-[-6rem] top-1/3 h-80 w-80 rounded-full bg-[#c7f0ff]/40 blur-[160px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(17,17,18,0.06),_transparent_60%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10 lg:px-12">
        {/* Brand header */}
        <header className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-black text-white shadow-[0_18px_40px_rgba(17,17,18,0.25)]">
              <img
                src="/logo-192x192.png"
                alt="Reframe logo"
                className="h-7 w-7"
              />
            </div>
            <div>
              <p className="font-display text-2xl font-semibold tracking-tight text-charcoal">
                Milotic
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-black/40">
                Reframe | Sidewalk intelligence
              </p>
            </div>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-2xl">
            <div className="relative">
              <div className="absolute inset-0 -translate-y-2 rounded-[24px] bg-gradient-to-br from-white via-[#f3f3f8] to-[#ffe9d3] blur-2xl" />
              <div className="relative z-10 rounded-[22px] border border-black/10 bg-white/95 p-8 shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
                <div className="mb-8 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber/10">
                    <Building2 className="h-8 w-8 text-amber" />
                  </div>
                  <h1 className="font-display text-3xl font-semibold tracking-tight text-charcoal">
                    Welcome to Reframe!
                  </h1>
                  <p className="mt-3 text-base text-black/60">
                    Let's set up your store brand to get started with managing your digital signage.
                  </p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-black/80"
                      >
                        Store Brand Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />
                        <input
                          id="name"
                          name="name"
                          type="text"
                          required
                          className="block w-full rounded-xl border border-black/10 bg-white px-10 py-3 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                          placeholder="Acme Cafe"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="address"
                        className="block text-sm font-medium text-black/80"
                      >
                        Address
                      </label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />
                        <input
                          id="address"
                          name="address"
                          type="text"
                          className="block w-full rounded-xl border border-black/10 bg-white px-10 py-3 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                          placeholder="123 Main St, San Francisco, CA 94102"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label
                          htmlFor="phone"
                          className="block text-sm font-medium text-black/80"
                        >
                          Phone
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />
                          <input
                            id="phone"
                            name="phone"
                            type="tel"
                            className="block w-full rounded-xl border border-black/10 bg-white px-10 py-3 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                            placeholder="(415) 555-0123"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            disabled={isLoading}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="website"
                          className="block text-sm font-medium text-black/80"
                        >
                          Website
                        </label>
                        <div className="relative">
                          <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />
                          <input
                            id="website"
                            name="website"
                            type="url"
                            className="block w-full rounded-xl border border-black/10 bg-white px-10 py-3 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                            placeholder="https://example.com"
                            value={website}
                            onChange={(e) => setWebsite(e.target.value)}
                            disabled={isLoading}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button
                      type="submit"
                      className="w-full justify-center text-base"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Creating store brand…' : 'Continue to Dashboard'}
                    </Button>
                  </div>

                  <p className="text-center text-xs text-black/50">
                    You can update these details anytime in settings.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
