import { NextRequest, NextResponse } from 'next/server'
import { revokeSession } from '@/lib/store'

export async function POST(request: NextRequest) {
  revokeSession(request.cookies.get('juntrax_session')?.value)
  const response = NextResponse.json({ message: 'Logged out' })
  response.cookies.set('juntrax_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 })
  return response
}
