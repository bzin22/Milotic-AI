import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, User, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { useAtomValue } from 'jotai'

import { useAuth } from '../contexts/AuthContext'
import { currentUserAtom } from '../store/atoms'
import { Button } from '../components/ui/button'

export function SignUp() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { signUp } = useAuth()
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

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setIsLoading(true)

    try {
      const { error } = await signUp(email, password, name)
      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Account created successfully!')
        // Navigation will be handled by useEffect after user state updates
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
      console.error('Signup error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8f9fb] text-charcoal">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-amber/30 blur-[140px]" />
        <div className="absolute right-[-6rem] top-1/3 h-80 w-80 rounded-full bg-[#c7f0ff]/40 blur-[160px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(17,17,18,0.06),_transparent_60%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10 lg:px-12">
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
            to="/login"
            className="text-sm text-black/60 hover:text-charcoal"
          >
            Already have an account?{' '}
            <span className="font-medium text-amber">Sign in</span>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">
            <div className="relative">
              <div className="absolute inset-0 -translate-y-2 rounded-[24px] bg-gradient-to-br from-white via-[#f3f3f8] to-[#ffe9d3] blur-2xl" />
              <div className="relative z-10 rounded-[22px] border border-black/10 bg-white/95 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
                <div className="mb-6 space-y-2 text-center">
                  <h1 className="font-display text-2xl font-semibold text-charcoal">
                    Create your Reframe account
                  </h1>
                  <p className="text-sm text-black/60">
                    Set up access to manage locations, devices, and ad variants.
                  </p>
                </div>

                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-black/80"
                      >
                        Full name
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />
                        <input
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          required
                          className="block w-full rounded-full border border-black/10 bg-white px-10 py-2.5 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                          placeholder="Alex Rivera"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-black/80"
                      >
                        Work email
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
                          placeholder="you@company.com"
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
                          autoComplete="new-password"
                          required
                          className="block w-full rounded-full border border-black/10 bg-white px-10 py-2.5 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="confirmPassword"
                        className="block text-sm font-medium text-black/80"
                      >
                        Confirm password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type="password"
                          autoComplete="new-password"
                          required
                          className="block w-full rounded-full border border-black/10 bg-white px-10 py-2.5 text-sm text-charcoal placeholder-black/35 shadow-xs outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/40"
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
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
                    {isLoading ? 'Creating account…' : 'Create account'}
                  </Button>

                  <p className="mt-3 text-center text-xs text-black/55">
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      className="font-medium text-amber hover:text-amber/90"
                    >
                      Sign in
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

