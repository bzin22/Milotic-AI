import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Lock, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { useAtomValue } from 'jotai'

import { useAuth } from '../contexts/AuthContext'
import { currentUserAtom } from '../store/atoms'
import { Button } from '../components/ui/button'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { signIn, signInWithGoogle } = useAuth()
  const currentUser = useAtomValue(currentUserAtom)
  const navigate = useNavigate()

  useEffect(() => {
    // Redirect if user is already logged in
    if (currentUser) {
      if (currentUser.storeBrandId || currentUser.role === 'super-admin') {
        navigate('/admin')
      } else {
        navigate('/onboarding')
      }
    }
  }, [currentUser, navigate])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { error } = await signIn(email, password)
      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Welcome back!')
        // Navigation will be handled by useEffect after user state updates
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    try {
      const { error } = await signInWithGoogle()
      if (error) {
        toast.error(error.message)
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
      console.error('Google sign-in error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8f9fb] text-charcoal">
      {/* Soft background glow, mirroring the landing page */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-amber/30 blur-[140px]" />
        <div className="absolute right-[-6rem] top-1/3 h-80 w-80 rounded-full bg-[#c7f0ff]/40 blur-[160px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(17,17,18,0.06),_transparent_60%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10 lg:px-12">
        {/* Brand header */}
        <header className="mb-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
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
          </Link>

          <Link
            to="/signup"
            className="text-sm text-black/60 hover:text-charcoal"
          >
            Don&apos;t have an account?{' '}
            <span className="font-medium text-amber">Sign up</span>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">
            <div className="relative">
              <div className="absolute inset-0 -translate-y-2 rounded-[24px] bg-gradient-to-br from-white via-[#f3f3f8] to-[#ffe9d3] blur-2xl" />
              <div className="relative z-10 rounded-[22px] border border-black/10 bg-white/95 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
                <div className="mb-6 space-y-2 text-center">
                  <h1 className="font-sans text-2xl font-semibold tracking-tight text-charcoal">
                    Sign in to Reframe
                  </h1>
                  <p className="text-sm text-black/60">
                    Access your dashboard to manage signage and variants.
                  </p>
                </div>

                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-black/80"
                      >
                        Email address
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          className="block w-full rounded-full border border-black/10 bg-white px-10 py-2.5 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium text-black/80"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />
                        <input
                          id="password"
                          name="password"
                          type="password"
                          autoComplete="current-password"
                          required
                          className="block w-full rounded-full border border-black/10 bg-white px-10 py-2.5 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="mt-2 w-full justify-center"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Signing in…' : 'Sign in'}
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full justify-center gap-3"
                    onClick={handleGoogleSignIn}
                    disabled={isLoading}
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Sign in with Google
                  </Button>

                  <p className="mt-3 text-center text-xs text-black/55">
                    Don&apos;t have an account?{' '}
                    <Link
                      to="/signup"
                      className="font-medium text-amber hover:text-amber/90"
                    >
                      Sign up
                    </Link>
                    .
                  </p>
                </form>
              </div>
            </div>
          </div>
        </main>

        <footer className="mt-6 flex items-center justify-start text-xs text-black/45">
          <Link
            to="/"
            className="inline-flex items-center gap-1 hover:text-charcoal"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to home
          </Link>
        </footer>
      </div>
    </div>
  )
}

