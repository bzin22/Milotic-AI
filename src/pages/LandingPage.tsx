import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  Check,
  CloudSun,
  Gauge,
  MapPin,
  Package,
  Palette,
  Radar,
  Sparkles,
  Wand2,
} from 'lucide-react'

import { Button } from '../components/ui/button'
import { ContactForm } from '../components/ContactForm'
import { WaitlistModal } from '../components/WaitlistModal'

const navLinks = [
  { label: 'Platform', href: '#platform' },
  { label: 'Features', href: '#features' },
  { label: 'Daily rhythm', href: '#daily-rhythm' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Contact', href: '#contact' },
]

const primaryNavLabel = navLinks[0].label

const metrics = [
  { label: 'AI generated ad variants', icon: Wand2 },
  { label: 'Inventory integration', icon: Package },
  { label: 'Localized context', icon: MapPin },
]

const featureCards = [
  {
    title: 'Updates context every hour',
    description:
      'Weather, inventory, and event APIs fold into a single model that updates alongside your business.',
    icon: Radar,
  },
  {
    title: 'Customized Marketing',
    description:
      'Upload your menu and connect your inventory management once and watch us generate ad variants for you.',
    icon: Palette,
  },
  {
    title: 'Outcome-driven analytics',
    description:
      'See dwell time, scans, and walk-ins in a comprehensive dashboard built to prove a return on investment.',
    icon: Gauge,
  },
]

const schedule = [
  {
    time: '08:30',
    label: 'Commute rush',
    headline: 'Morning handoff for commuters',
    detail: 'Transit riders catch mobile pickup CTA synced with train arrivals.',
    status: 'Complete',
    meta: [
      { label: 'Trigger', value: 'Peak platform traffic' },
      { label: 'CTA', value: 'Pre-order & walk-through' },
    ],
  },
  {
    time: '12:05',
    label: 'Now live',
    headline: 'Citrus Heat Latte spotlight',
    detail:
      'Warm drink storytelling tuned to drizzle, proximity traffic, and lunchtime pace.',
    status: 'Live now',
    active: true,
    meta: [
      { label: 'Trigger', value: 'Lunchtime drizzle' },
      { label: 'Audience', value: 'Office crowd' },
      { label: 'CTA', value: 'Skip the line scan' },
    ],
  },
  {
    time: '12:18',
    label: 'Next up • 13 min',
    headline: 'Union Square Greenmarket feature',
    detail:
      'Fresh produce spotlight cues up once the drizzle eases, catching afternoon market foot traffic.',
    status: 'Queued',
    meta: [
      { label: 'Focus', value: 'Union Square Greenmarket' },
      { label: 'Canvas', value: 'Seasonal produce carousel' },
    ],
  },
  {
    time: '16:05',
    label: 'Switch in 4 hrs',
    headline: 'Evening rush express queue',
    detail:
      'Window signage pivots to speed orders for post-office commuters and NYU classes letting out.',
    status: 'Scheduled',
    meta: [
      { label: 'Trigger', value: 'Evening commuter surge' },
      { label: 'Countdown', value: '4 hours' },
    ],
  },
]

const pricingPlans = [
  {
    name: 'Starter',
    price: '$200',
    period: 'mo per storefront',
    bestFor: 'Single location storefronts & first-time users',
    features: [
      '1x Reframe unit',
      'AI-powered content that adapts to real-world data',
      '30 custom ads generated per month',
      'Works 24/7, rain or shine',
      'Setup & training included',
    ],
    outcomes: [
      'Increased foot traffic during slow hours',
      'Better conversion on promotions',
      'Real-time adaptation to weather & time',
    ],
    popular: false,
  },
  {
    name: 'Premium',
    price: '$500',
    period: 'mo per storefront',
    bestFor: 'Growing chains with multiple locations',
    features: [
      'Everything in Starter, plus:',
      'Unlimited custom ad generation',
      'Custom integration for POS & inventory tracking',
      'Performance analytics & insights',
      'A/B testing for your best offers',
      'Priority phone & email support',
    ],
    outcomes: [
      'Data-driven optimization',
      'Maximum ROI on promotions',
      'Scalability across locations',
    ],
    popular: true,
  },
]

export function LandingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [latteLoaded, setLatteLoaded] = useState(false)
  const [waitlistOpen, setWaitlistOpen] = useState(false)
  const [aframeVideoReady, setAframeVideoReady] = useState(false)
  const demoVideoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const videoElement = demoVideoRef.current
    if (!videoElement) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            videoElement.play().catch(() => {
              // Autoplay not supported or blocked, silently fail
            })
          }
        })
      },
      { threshold: 0.5 }
    )

    observer.observe(videoElement)

    return () => {
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileNavOpen(false)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileNavOpen])

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8f9fb] text-charcoal">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-amber/30 blur-[140px]" />
        <div className="absolute right-[-6rem] top-1/3 h-80 w-80 rounded-full bg-[#c7f0ff]/40 blur-[160px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(17,17,18,0.06),_transparent_60%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 pb-24 pt-12 lg:px-12">
        <header className="relative mb-16 flex items-center justify-between">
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

          <nav className="hidden items-center gap-1 rounded-full border border-black/10 bg-white/70 px-2 py-1 text-sm text-black/60 backdrop-blur md:flex">
            {navLinks.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className={`rounded-full px-4 py-2 transition-all ${
                  label === primaryNavLabel
                    ? 'bg-charcoal text-white shadow-[0_10px_30px_rgba(17,17,18,0.18)]'
                    : 'hover:text-charcoal'
                }`}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Button asChild variant="ghost" className="h-11 rounded-full px-5 text-sm">
              <Link to="/login">Sign In</Link>
            </Button>
            <Button asChild className="h-11 rounded-full bg-white px-5 text-sm hover:bg-white/90">
              <a href="#contact">Join Waitlist</a>
            </Button>
          </div>

          <button
            type="button"
            className="relative z-50 flex flex-col items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white/80 p-3 text-charcoal shadow-sm transition md:hidden"
            aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((prev) => !prev)}
          >
            <span
              className={`h-0.5 w-6 rounded-full bg-charcoal transition-transform ${
                mobileNavOpen ? 'translate-y-[6px] rotate-45' : ''
              }`}
            />
            <span
              className={`h-0.5 w-6 rounded-full bg-charcoal transition-opacity ${
                mobileNavOpen ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <span
              className={`h-0.5 w-6 rounded-full bg-charcoal transition-transform ${
                mobileNavOpen ? '-translate-y-[6px] -rotate-45' : ''
              }`}
            />
          </button>

          {mobileNavOpen ? (
            <>
              <div
                className="fixed inset-0 z-40 bg-white/40 backdrop-blur-md md:hidden"
                onClick={() => setMobileNavOpen(false)}
              />
              <div className="fixed inset-x-4 top-24 z-50 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-[28px] border border-black/10 bg-white/98 p-6 shadow-[0_30px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl md:hidden">
                <nav className="flex flex-col gap-3 text-base text-charcoal">
                  {navLinks.map(({ label, href }) =>
                    label === 'Contact' ? (
                      <Button
                        asChild
                        key={label}
                        className="h-12 rounded-full px-6 text-base"
                        onClick={() => setMobileNavOpen(false)}
                      >
                        <a href={href}>{label}</a>
                      </Button>
                    ) : (
                      <a
                        key={label}
                        href={href}
                        onClick={() => setMobileNavOpen(false)}
                        className={`block rounded-full px-5 py-4 font-medium transition ${
                          label === primaryNavLabel
                            ? 'bg-charcoal text-white shadow-[0_10px_30px_rgba(17,17,18,0.18)]'
                            : 'hover:bg-black/5 hover:text-charcoal'
                        }`}
                      >
                        {label}
                      </a>
                    ),
                  )}
                </nav>
              </div>
            </>
          ) : null}
        </header>

        <main className="grid flex-1 items-start gap-16 lg:grid-cols-[1fr,0.95fr]">
          <section id="platform" className="space-y-10 scroll-mt-32">
            <div>
              <h1 className="font-display text-5xl font-semibold leading-[1.25] tracking-tight text-charcoal sm:text-6xl lg:text-7xl">
                <span className="block pb-2 bg-gradient-to-r from-charcoal via-charcoal to-amber bg-clip-text text-transparent">
                  Adaptive hardware for physical marketing
                </span>
              </h1>
              <p className="mt-8 max-w-xl text-lg text-black/65">
              Meet Reframe, the adaptive A-frame that updates your outdoor signage based on
              live weather data, real-time inventory, and nearby events. Leave it on the curb,
              and let AI-powered storytelling convert passersby into customers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button
                asChild
                size="lg"
                className="rounded-full px-8 text-base"
              >
                <a href="#contact">
                  Get in touch
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button
                onClick={() => setWaitlistOpen(true)}
                variant="secondary"
                size="lg"
                className="rounded-full px-8 text-base"
              >
                Join Waitlist
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {metrics.map((metric) => {
                const Icon = metric.icon
                return (
                  <div
                    key={metric.label}
                    className="group flex flex-col gap-3 rounded-3xl border border-black/10 bg-white/80 px-5 py-6 backdrop-blur transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-charcoal to-black/90 text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-7 w-7" />
                    </div>
                    <p className="text-xs uppercase tracking-wide text-black/45">
                      {metric.label}
                    </p>
                  </div>
                )
              })}
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-white/80 shadow-lg backdrop-blur">
              <img
                src="/assets/aframe-placeholder.webp"
                alt=""
                aria-hidden="true"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  aframeVideoReady ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <video
                src="https://dwgqulm0s55e4.cloudfront.net/aframe.mp4"
                autoPlay
                loop
                muted
                playsInline
                onCanPlay={() => setAframeVideoReady(true)}
                className={`w-full transition-opacity duration-700 ${
                  aframeVideoReady ? 'opacity-100' : 'opacity-0'
                }`}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </section>

          <section className="relative w-full max-w-[520px] place-self-center">
            <div className="absolute inset-0 -translate-y-4 rounded-[40px] bg-gradient-to-br from-white via-[#f3f3f8] to-[#ffe9d3] blur-3xl" />
            <div className="relative z-10 flex flex-col gap-3">
              <p className="mt-4 max-w-md text-sm font-semibold text-charcoal text-center">
              Quickly deploy customized street-level signage from your dashboard.
              </p>
              <div className="relative overflow-hidden rounded-[36px] border border-black/10 bg-white/95 shadow-[0_32px_80px_rgba(15,23,42,0.08)] backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
                <div>
                  <p className="font-display text-sm font-medium text-amber">
                    Ember Coffee
                  </p>
                  <p className="font-display text-2xl font-semibold text-charcoal">
                    Broadway & 16th Street
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-charcoal px-3 py-1.5 text-xs font-medium text-white">
                  <Sparkles className="h-4 w-4 text-amber" />
                  Auto
                </span>
              </div>

              <div className="space-y-6 bg-gradient-to-br from-charcoal via-graphite to-black px-6 pb-8 pt-10 text-white">
                <div className="flex flex-col gap-6 rounded-3xl bg-white/5 p-6 backdrop-blur">
                  <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-black/10 shadow-inner">
                    <img
                      src="/assets/citrus-heat-latte-placeholder.webp"
                      alt=""
                      aria-hidden="true"
                      className={`absolute inset-0 h-full w-full object-cover blur-lg transition-opacity duration-700 ${
                        latteLoaded ? 'opacity-0' : 'opacity-100'
                      }`}
                    />
                    <img
                      src="/assets/citrus-heat-latte.webp"
                      alt="Citrus Heat Latte signage concept"
                      loading="lazy"
                      onLoad={() => setLatteLoaded(true)}
                      className={`relative h-64 w-full object-cover transition-opacity duration-700 ${
                        latteLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>

                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <p className="text-[11px] uppercase tracking-[0.32em] text-white/50">
                          Current sign output
                        </p>
                        <h2 className="mt-2 font-display text-4xl font-semibold">
                          Citrus Heat Latte
                        </h2>
                      </div>
                      <div className="flex flex-col items-center gap-3 rounded-3xl border border-white/30 bg-white/10 p-4 text-white/80 backdrop-blur">
                        <CloudSun className="h-8 w-8 text-amber" />
                        <p className="text-xs uppercase tracking-[0.28em] text-white/60">
                          41°F drizzle
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-white/70">
                      Spiced orange crema, smoked cinnamon, and oat foam
                      engineered for cold-weather walkers.
                    </p>
                  </div>

                  <div className="grid gap-3 rounded-2xl bg-white px-5 py-4 text-sm text-charcoal shadow-lg">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                        Trigger
                      </p>
                      <span className="font-medium">Lunchtime showers</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                        Audience
                      </p>
                      <span className="font-medium">Office crowd</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                        CTA
                      </p>
                      <span className="font-medium">Skip the line scan</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-4 py-4 text-sm text-white/80 backdrop-blur">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.26em] text-white/50">
                      Next up • 13 min
                    </p>
                    <p>Union Square Greenmarket feature</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="rounded-full border border-white/30 bg-white/10 text-white hover:bg-white hover:text-charcoal"
                  >
                    Override
                  </Button>
                </div>
              </div>
            </div>
            </div>
          </section>
        </main>

        <section id="features" className="mt-24 space-y-12 scroll-mt-32">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-black/40">
                Platform highlights
              </p>
              <h3 className="mt-3 font-display text-3xl font-semibold text-charcoal sm:text-[40px] sm:leading-[1.1]">
              A simplified dashboard that lets you control your signage in real-time.
              </h3>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {featureCards.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="group flex flex-col gap-4 rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm backdrop-blur transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/5 text-black/60 transition-colors group-hover:bg-black/10 group-hover:text-charcoal">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display text-xl font-semibold text-charcoal">
                      {feature.title}
                    </p>
                    <p className="mt-2 text-sm text-black/60">
                      {feature.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="mt-24 space-y-8">
          <div className="text-center space-y-4">
            <p className="text-xs uppercase tracking-[0.32em] text-black/40">
              See it in action
            </p>
            <h3 className="font-display text-3xl font-semibold text-charcoal sm:text-[40px] sm:leading-[1.1]">
              AI curates every slot, you approve with one swipe.
            </h3>
          </div>

          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[32px] border border-black/10 bg-white/80 shadow-2xl backdrop-blur">
            <video
              ref={demoVideoRef}
              src="https://dwgqulm0s55e4.cloudfront.net/naya-delights-trimmed.mp4"
              controls
              muted
              playsInline
              loop
              className="w-full"
              poster="/assets/naya-delights-poster.webp"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </section>

        <section
          id="daily-rhythm"
          className="mt-20 grid gap-8 rounded-[32px] border border-black/10 bg-white/80 p-8 shadow-xl backdrop-blur scroll-mt-32 lg:grid-cols-[0.55fr,1fr]"
        >
          <div className="space-y-5">
            <p className="text-xs uppercase tracking-[0.32em] text-black/40">
              Daily rhythm
            </p>
            <h3 className="font-display text-[34px] font-semibold leading-tight text-charcoal">
              AI curates every slot, you approve with one swipe.
            </h3>
            <p className="text-sm text-black/65">
              Reframe detects upcoming light rain and triggers the Citrus Heat Latte ad. Then a Union Square Greenmarket special spins up, attracting shoppers nearby.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {schedule.map((item) => (
              <div
                key={item.time}
                className={`group rounded-3xl border px-5 py-6 transition-all ${
                  item.active
                    ? 'border-amber bg-white shadow-lg'
                    : 'border-transparent bg-white/70 hover:border-black/10 hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    {item.label && (
                      <p
                        className={`text-[11px] uppercase tracking-[0.28em] ${
                          item.active ? 'text-amber' : 'text-black/35'
                        }`}
                      >
                        {item.label}
                      </p>
                    )}
                    <p className="mt-3 font-display text-3xl font-semibold text-charcoal">
                      {item.time}
                    </p>
                  </div>
                  <span
                    className={`text-xs uppercase tracking-[0.28em] ${
                      item.active ? 'text-amber' : 'text-black/40'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-4 font-medium text-charcoal">
                  {item.headline}
                </p>
                <p className="mt-2 text-sm text-black/60">{item.detail}</p>
                {item.meta?.length ? (
                  <dl className="mt-4 grid gap-2 rounded-2xl border border-black/10 bg-white/70 p-3 text-xs text-black/55 transition duration-200 group-hover:border-black/20 group-hover:bg-white group-hover:shadow-md">
                    {item.meta.map((metaItem) => (
                      <div
                        key={`${item.time}-${metaItem.label}`}
                        className="flex items-center justify-between gap-4"
                      >
                        <dt className="uppercase tracking-[0.26em] text-black/35">
                          {metaItem.label}
                        </dt>
                        <dd className="font-medium text-charcoal">
                          {metaItem.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section id="pricing" className="mt-24 space-y-12 scroll-mt-32">
          <div className="text-center space-y-4">
            <p className="text-xs uppercase tracking-[0.32em] text-black/40">
              Simple, transparent pricing
            </p>
            <h3 className="font-display text-3xl font-semibold text-charcoal sm:text-[40px] sm:leading-[1.1]">
              Choose the plan that fits your business
            </h3>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {pricingPlans.map((plan) => (
              <div
                key={plan.name}
                className={`group relative flex flex-col overflow-hidden rounded-[32px] border p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                  plan.popular
                    ? 'border-amber bg-gradient-to-br from-white via-white to-amber/5 shadow-xl'
                    : 'border-black/10 bg-white/80 backdrop-blur hover:border-black/20'
                }`}
              >
                {plan.popular && (
                  <div className="absolute right-6 top-6">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber to-amber/80 px-3 py-1 text-xs font-medium text-white shadow-lg">
                      <Sparkles className="h-3 w-3" />
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <h4 className="font-display text-2xl font-semibold text-charcoal">
                      {plan.name}
                    </h4>
                    <p className="mt-2 text-sm text-black/60">
                      {plan.bestFor}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-5xl font-semibold text-charcoal">
                      {plan.price}
                    </span>
                    <span className="text-lg text-black/50">/{plan.period}</span>
                  </div>

                  <Button
                    asChild
                    variant={plan.popular ? 'default' : 'default'}
                    className={`w-full rounded-full py-6 text-base ${
                      plan.popular
                        ? 'bg-gradient-to-r from-amber to-amber/90 text-white shadow-lg hover:shadow-xl hover:from-amber/90 hover:to-amber/80'
                        : 'bg-gradient-to-r from-charcoal to-black/90 text-white shadow-lg hover:shadow-xl'
                    }`}
                  >
                    <a href="#contact">Get Started</a>
                  </Button>

                  <div className="space-y-6 pt-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.26em] text-black/40 mb-4">
                        What you get
                      </p>
                      <ul className="space-y-3">
                        {plan.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-3 text-sm text-black/70"
                          >
                            <Check className="h-5 w-5 shrink-0 text-amber mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-black/10 bg-black/[0.02] p-5">
                      <p className="text-xs uppercase tracking-[0.26em] text-black/40 mb-3">
                        What you'll see
                      </p>
                      <ul className="space-y-2">
                        {plan.outcomes.map((outcome) => (
                          <li
                            key={outcome}
                            className="flex items-start gap-2 text-sm text-black/70"
                          >
                            <span className="text-amber">•</span>
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-[32px] border border-black/10 bg-white/80 p-8 text-center backdrop-blur">
            <p className="text-sm text-black/70">
              Every plan includes <span className="font-semibold text-charcoal">free installation, hardware, and a 14-day risk-free trial</span>.
            </p>
            <p className="mt-3 text-sm text-black/60">
              Not sure which plan? <a href="#contact" className="font-medium text-charcoal underline decoration-amber decoration-2 underline-offset-2 hover:text-amber transition-colors">Talk to us</a> — we'll help you choose. Multi-location pricing available.
            </p>
          </div>
        </section>

        <section
          id="contact"
          className="mt-24 grid gap-10 rounded-[32px] border border-black/10 bg-white/90 p-10 shadow-xl backdrop-blur-md scroll-mt-32 lg:grid-cols-[0.6fr,1fr]"
        >
          <div className="space-y-6">
            <p className="text-xs uppercase tracking-[0.32em] text-black/40">
              Talk with us
            </p>
            <h3 className="font-display text-[34px] font-semibold leading-tight text-charcoal">
              Ready to bring adaptive signage to your store?
            </h3>
            <p className="text-sm text-black/65">
              Share a few details about your location and goals. We'll get back to you within 24 hours.
            </p>
          </div>
          <ContactForm />
        </section>
      </div>

      <WaitlistModal isOpen={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
    </div>
  )
}
