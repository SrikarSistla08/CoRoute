import SocialFeed from '@/components/SocialFeed'
import { Rss } from 'lucide-react'

export const metadata = {
  title: 'Community Feed — CoRoute',
  description: 'See what riders and drivers are sharing on CoRoute.'
}

export default function FeedPage() {
  return (
    <main className="page-container py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Rss size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Community feed</h1>
            <p className="text-sm text-slate-500">Photos, reviews, and stories from riders.</p>
          </div>
        </div>

        <SocialFeed />
      </div>
    </main>
  )
}
