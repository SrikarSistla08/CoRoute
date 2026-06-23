import { NextResponse } from 'next/server'

export async function GET() {
  // TODO: return current user's profile data
  return NextResponse.json({ success: true, profile: null })
}

export async function PUT(request: Request) {
  const body = await request.json()
  // TODO: update current user's profile
  return NextResponse.json({ success: true, body })
}
