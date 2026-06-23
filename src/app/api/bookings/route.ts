import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()
  // TODO: create booking + payment intent
  return NextResponse.json({ success: true, body })
}
