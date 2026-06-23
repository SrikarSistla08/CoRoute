import { NextResponse } from 'next/server'

export async function GET(request: Request, { params }: { params: { userId: string } }) {
  const { userId } = params
  // TODO: return public profile for userId
  return NextResponse.json({ success: true, userId, profile: null })
}
