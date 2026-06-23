import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()
  // TODO: release escrow and transfer funds to driver
  return NextResponse.json({ success: true, body })
}
