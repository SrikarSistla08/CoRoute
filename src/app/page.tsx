'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import TripFeed from '@/components/TripFeed'
import SocialFeed from '@/components/SocialFeed'
import {
  Search, Shield, CreditCard, ArrowRight, MapPin, Users, Star, Rss,
  Zap, Clock, TrendingUp, CheckCircle2, ChevronRight, Sparkles
} from 'lucide-react'

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <LiveActivityBar />
      <StatsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TripFeedSection />
      <TestimonialsSection />
      <SocialFeedSection />
      <CTASection />
    </main>
  )
}

/* ─── Animated Counter ─── */
function AnimatedCounter({ target, prefix = '', suffix = '' }: { target: number; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const duration = 1600
          const steps = 60
          const increment = target / steps
          let current = 0
          const timer = setInterval(() => {
            current += increment
            if (current >= target) {
              setCount(target)
              clearInterval(timer)
            } else {
              setCount(Math.floor(current))
            }
          }, duration / steps)
        }
      },
      { threshold: 0.5 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [target])

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>
}

/* ─── Hero ─── */
function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/50 via-surface-50 to-surface-50 pb-16 pt-20 sm:pt-28">
      {/* Blurred decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-brand-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-brand-300/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-brand-100/20 blur-3xl" />
      </div>

      {/* Floating badges */}
      <div className="absolute top-24 left-[10%] hidden animate-float lg:block">
        <div className="flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-2.5 shadow-lg backdrop-blur-sm border border-surface-100">
          <CheckCircle2 size={16} className="text-emerald-500" />
          <span className="text-xs font-semibold text-slate-700">247 rides today</span>
        </div>
      </div>
      <div className="absolute top-32 right-[8%] hidden animate-float stagger-2 lg:block">
        <div className="flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-2.5 shadow-lg backdrop-blur-sm border border-surface-100">
          <Star size={16} className="fill-amber-400 text-amber-400" />
          <span className="text-xs font-semibold text-slate-700">4.9 avg rating</span>
        </div>
      </div>
      <div className="absolute bottom-24 left-[15%] hidden animate-float stagger-4 lg:block">
        <div className="flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-2.5 shadow-lg backdrop-blur-sm border border-surface-100">
          <Zap size={16} className="text-brand-500" />
          <span className="text-xs font-semibold text-slate-700">$32 saved avg</span>
        </div>
      </div>

      <div className="page-container relative">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex animate-fade-in-up items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-medium text-brand-700">
            <Shield size={14} />
            Verified riders & drivers
          </div>
          <h1 className="mt-6 animate-fade-in-up stagger-1 text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
            Split the cost,
            <br />
            <span className="bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
              share the ride
            </span>
          </h1>
          <p className="mx-auto mt-6 animate-fade-in-up stagger-2 max-w-xl text-lg text-slate-600 leading-8">
            The smart way to travel between cities. Post a trip, find a ride, and save money
            while meeting new people along the way.
          </p>

          <div className="mt-10 flex animate-fade-in-up stagger-3 flex-wrap items-center justify-center gap-4">
            <Link href="/search" className="btn-primary gap-2 text-base !px-8 !py-4">
              Find a ride
              <ArrowRight size={18} />
            </Link>
            <Link href="/signup" className="btn-secondary gap-2 text-base !px-8 !py-4">
              <Users size={18} />
              Start driving
            </Link>
          </div>

          <div className="mt-12 flex animate-fade-in-up stagger-4 flex-wrap items-center justify-center gap-8 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-1">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-brand-100 text-[10px] font-bold text-brand-600">
                    {i}
                  </div>
                ))}
              </div>
              <span className="text-slate-600 font-medium">Trusted by 2,000+ travelers</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Star size={16} className="fill-amber-400 text-amber-400" />
              <span className="text-slate-600 font-medium">4.8 average rating</span>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="col-span-2 overflow-hidden rounded-3xl sm:col-span-2">
            <Image src="/2.JPG" alt="Road trip" width={800} height={400} className="h-56 w-full object-cover transition duration-500 hover:scale-105" priority />
          </div>
          <div className="overflow-hidden rounded-3xl">
            <Image src="/1.jpeg" alt="Car" width={400} height={200} className="h-56 w-full object-cover transition duration-500 hover:scale-105" />
          </div>
          <div className="overflow-hidden rounded-3xl">
            <Image src="/3.JPG" alt="Highway" width={400} height={200} className="h-56 w-full object-cover transition duration-500 hover:scale-105" />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── Live Activity Bar ─── */
function LiveActivityBar() {
  const [pulse, setPulse] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => setPulse((p) => !p), 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="border-y border-surface-200/60 bg-white">
      <div className="page-container flex flex-wrap items-center justify-center gap-6 py-4 text-sm sm:gap-10">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 ${pulse ? 'animate-ping-slow' : ''}`} />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <span className="font-medium text-slate-600"><strong className="text-slate-900">18</strong> people riding right now</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <TrendingUp size={15} className="text-brand-500" />
          <span><strong className="text-slate-900">34</strong> new trips this week</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <Clock size={15} className="text-amber-500" />
          <span>Next ride departs in <strong className="text-slate-900">2h 14m</strong></span>
        </div>
      </div>
    </section>
  )
}

/* ─── Stats ─── */
function StatsSection() {
  const stats = [
    { label: 'Active riders', value: 2000, suffix: '+' },
    { label: 'Trips completed', value: 5200, suffix: '' },
    { label: 'Cities covered', value: 12, suffix: '+' },
    { label: 'Avg. savings', value: 32, prefix: '$', suffix: '' },
  ]

  return (
    <section className="py-14">
      <div className="page-container">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-slate-900 sm:text-4xl">
                <AnimatedCounter target={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              </div>
              <div className="mt-1 text-sm text-slate-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Features ─── */
function FeaturesSection() {
  const features = [
    { icon: Shield, title: 'Verified community', description: 'ID verification, driver profiles, and honest reviews keep everyone accountable and safe.', color: 'bg-emerald-50 text-emerald-600' },
    { icon: CreditCard, title: 'Fair pricing', description: 'Transparent pricing with no hidden fees. Pay exactly what you see, every time.', color: 'bg-amber-50 text-amber-600' },
    { icon: MapPin, title: 'Smart routes', description: 'Popular corridors between cities with convenient meeting points that work for everyone.', color: 'bg-brand-50 text-brand-600' },
  ]

  return (
    <section className="bg-white py-20">
      <div className="page-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="section-title">Why CoRoute?</h2>
          <p className="mt-3 text-slate-600 leading-relaxed">We make city-to-city travel affordable, social, and safe.</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {features.map((f, i) => (
            <div key={f.title} className={`card group p-8 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1 stagger-${i + 1}`}>
              <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${f.color} transition-transform duration-300 group-hover:scale-110`}>
                <f.icon size={26} />
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── How It Works ─── */
function HowItWorksSection() {
  const steps = [
    { num: '01', title: 'Search your route', desc: 'Enter your cities and travel date to find available rides heading your way.', icon: Search },
    { num: '02', title: 'Book your seat', desc: 'Review driver profiles, pick your seat, and pay securely through our platform.', icon: CheckCircle2 },
    { num: '03', title: 'Enjoy the ride', desc: 'Meet at the pickup point, hop in, and enjoy a comfortable ride with good company.', icon: Sparkles },
  ]

  return (
    <section className="py-20">
      <div className="page-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="section-title">How it works</h2>
          <p className="mt-3 text-slate-600 leading-relaxed">Getting where you need to go has never been easier.</p>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.num} className="relative group">
              {i < steps.length - 1 && (
                <div className="absolute -right-4 top-12 hidden sm:block text-surface-300 transition-colors group-hover:text-brand-400">
                  <ChevronRight size={28} />
                </div>
              )}
              <div className="card p-8 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 text-2xl font-bold text-white shadow-lg shadow-brand-500/25 transition-transform duration-300 group-hover:scale-110">
                  {step.num}
                </div>
                <h3 className="mt-6 text-lg font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Trip Feed ─── */
function TripFeedSection() {
  return (
    <section className="bg-white py-20">
      <div className="page-container">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700 mb-4">
            <Zap size={14} />
            Book fast
          </div>
          <h2 className="section-title">Available trips</h2>
          <p className="mt-3 text-slate-600 leading-relaxed">Rides posted by verified drivers in your area.</p>
        </div>
        <div className="mt-10">
          <TripFeed />
        </div>
      </div>
    </section>
  )
}

/* ─── Testimonials ─── */
const testimonials = [
  {
    name: 'Sarah M.',
    role: 'Nashville → Birmingham weekly rider',
    text: 'I was skeptical at first, but CoRoute saved me $200/month on my commute. The drivers are always punctual and the escrow system makes me feel safe.',
    rating: 5,
    initial: 'S',
    color: 'bg-rose-100 text-rose-700',
  },
  {
    name: 'James K.',
    role: 'Memphis student',
    text: 'As a broke college student, this is a lifesaver. Rides are $25 instead of $60 for a bus ticket. Plus I\'ve made actual friends on the rides.',
    rating: 5,
    initial: 'J',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    name: 'Priya R.',
    role: 'Knoxville → Nashville commuter',
    text: 'The ID verification and emergency contact features give me peace of mind. My parents love that they can see my ride details.',
    rating: 5,
    initial: 'P',
    color: 'bg-violet-100 text-violet-700',
  },
]

function TestimonialsSection() {
  return (
    <section className="py-20">
      <div className="page-container">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-medium text-amber-700 mb-4">
            <Star size={14} className="fill-amber-400" />
            Loved by riders
          </div>
          <h2 className="section-title">What people are saying</h2>
          <p className="mt-3 text-slate-600 leading-relaxed">Real reviews from real riders on CoRoute.</p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {testimonials.map((t, i) => (
            <div key={t.name} className={`card p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 stagger-${i + 1}`}>
              <div className="flex items-center gap-1 mb-4">
                {[...Array(t.rating)].map((_, j) => (
                  <Star key={j} size={16} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
              <div className="mt-5 flex items-center gap-3 border-t border-surface-100 pt-4">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold ${t.color}`}>{t.initial}</div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Social Feed ─── */
function SocialFeedSection() {
  return (
    <section className="bg-white py-20">
      <div className="page-container">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 mb-4">
            <Rss size={14} />
            Community feed
          </div>
          <h2 className="section-title">What riders are sharing</h2>
          <p className="mt-3 text-slate-600 leading-relaxed">Real stories, photos, and reviews from the CoRoute community.</p>
        </div>
        <div className="mx-auto mt-12 max-w-2xl">
          <SocialFeed maxPosts={3} />
          <div className="mt-8 text-center">
            <Link href="/feed" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-500 transition-colors">
              View all posts
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── CTA ─── */
function CTASection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 py-20">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      </div>
      <div className="page-container relative text-center">
        <h2 className="text-3xl font-bold text-white sm:text-4xl">Ready to hit the road?</h2>
        <p className="mx-auto mt-4 max-w-lg text-brand-100 leading-relaxed">
          Join thousands of travelers saving money and making connections on every trip.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/signup" className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-brand-700 shadow-xl shadow-brand-900/20 transition-all hover:bg-surface-50 hover:shadow-2xl active:scale-[0.98]">
            Get started — it&apos;s free
            <ArrowRight size={18} />
          </Link>
          <Link href="/search" className="inline-flex items-center gap-2 rounded-2xl border border-white/30 px-8 py-4 text-sm font-semibold text-white transition-all hover:bg-white/10 active:scale-[0.98]">
            Browse rides
          </Link>
        </div>
        <p className="mt-6 text-xs text-brand-200">No credit card required. Join in 30 seconds.</p>
      </div>
    </section>
  )
}
