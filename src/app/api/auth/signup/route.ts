import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()
  // TODO: create Firebase Auth user and send verification email
  return NextResponse.json({ success: true, body })
}
