import Link from 'next/link'
import TripFeed from '@/components/TripFeed'

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:px-8 lg:px-12">
      <section className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <div className="space-y-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-indigo-600">CoRoute MVP</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Get home. Get there. Share the ride.
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              Build the first interstate carpool marketplace for weekend travel between Nashville and Birmingham.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/search"
              className="rounded-2xl bg-slate-900 px-6 py-4 text-center text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Search Trips
            </Link>
            <Link
              href="/dashboard"
              className="rounded-2xl border border-slate-200 px-6 py-4 text-center text-sm font-semibold text-slate-900 transition hover:border-slate-300"
            >
              Driver dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <TripFeed />
      </section>
    </main>
  )
}
