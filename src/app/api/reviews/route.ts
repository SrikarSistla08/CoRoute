import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()
  // TODO: create review record for a completed booking
  return NextResponse.json({ success: true, body })
}

export async function GET(request: Request) {
  const revieweeId = new URL(request.url).searchParams.get('revieweeId')
  // TODO: return reviews for revieweeId
  return NextResponse.json({ success: true, revieweeId, reviews: [] })
}
