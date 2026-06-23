import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()
  // TODO: verify credentials and return session/token
  return NextResponse.json({ success: true, body })
}
