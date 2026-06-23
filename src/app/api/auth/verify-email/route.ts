import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token')
  // TODO: verify email token and update user record
  return NextResponse.json({ success: true, token })
}
