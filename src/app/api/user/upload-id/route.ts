import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  // TODO: upload ID photo to Firebase Storage and mark pending verification
  return NextResponse.json({ success: true })
}
