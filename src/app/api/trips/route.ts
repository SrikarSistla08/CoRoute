import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()

  // TODO: implement trip creation using Firebase Admin or Firestore client
  return NextResponse.json({ success: true, trip: body })
}
