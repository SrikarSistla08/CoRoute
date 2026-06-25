'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Heart, MessageCircle, Share2, Star, MapPin, Trophy } from 'lucide-react'
import { FeedPost as FeedPostType } from '@/lib/sample-data'

interface Props {
  post: FeedPostType
}

export default function FeedPost({ post }: Props) {
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(post.likes)

  const handleLike = () => {
    setLiked(!liked)
    setLikes(liked ? likes - 1 : likes + 1)
  }

  const typeBadge = {
    trip_photo: { label: 'Shared a trip photo', icon: '📸' },
    review: { label: 'Left a review', icon: '⭐' },
    trip_completed: { label: 'Completed a milestone', icon: '🎉' },
    milestone: { label: 'Achievement unlocked', icon: '🛡️' }
  }[post.type]

  return (
    <article className="card p-0 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-5 pb-0">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ${post.userColor}`}>
          {post.userInitial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900">{post.userName}</p>
          <p className="text-xs text-slate-500">{typeBadge.icon} {typeBadge.label} · {post.timeAgo}</p>
        </div>
        {post.rating && (
          <div className="flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1">
            <Star size={13} className="fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-amber-700">{post.rating}</span>
          </div>
        )}
      </div>

      {/* Route tag */}
      {post.route && (
        <div className="px-5 pt-3">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
            <MapPin size={12} />
            {post.route}
          </span>
        </div>
      )}

      {/* Photo */}
      {post.photoUrl && (
        <div className="mt-3 overflow-hidden">
          <Image
            src={post.photoUrl}
            alt="Trip photo"
            width={800}
            height={500}
            className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105 sm:h-80"
          />
        </div>
      )}

      {/* Milestone badge */}
      {post.type === 'trip_completed' && (
        <div className="mx-5 mt-4 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 px-4 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Trophy size={20} />
          </div>
          <p className="text-sm font-semibold text-amber-800">50 rides milestone!</p>
        </div>
      )}

      {/* Text */}
      <div className="px-5 pt-4 pb-2">
        <p className="text-sm leading-relaxed text-slate-700">{post.text}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 border-t border-surface-100 px-5 py-3">
        <button
          onClick={handleLike}
          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all hover:bg-surface-50 active:scale-95"
        >
          <Heart
            size={16}
            className={`transition-all duration-200 ${liked ? 'fill-rose-500 text-rose-500 scale-110' : 'text-slate-400'}`}
          />
          <span className={liked ? 'text-rose-600' : 'text-slate-500'}>{likes}</span>
        </button>
        <button className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition-all hover:bg-surface-50 active:scale-95">
          <MessageCircle size={16} />
          <span>{post.comments}</span>
        </button>
        <button className="ml-auto flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition-all hover:bg-surface-50 active:scale-95">
          <Share2 size={16} />
        </button>
      </div>
    </article>
  )
}
