'use client'

import FeedPost from './FeedPost'
import { sampleFeedPosts } from '@/lib/sample-data'
import { Rss } from 'lucide-react'

interface Props {
  maxPosts?: number
}

export default function SocialFeed({ maxPosts }: Props) {
  const posts = maxPosts ? sampleFeedPosts.slice(0, maxPosts) : sampleFeedPosts

  return (
    <div className="space-y-5">
      {posts.map((post) => (
        <FeedPost key={post.id} post={post} />
      ))}
    </div>
  )
}
