import { NextRequest, NextResponse } from 'next/server'
import { createSession, findUser, publicUser, verifyPassword } from '@/lib/store'

export async function POST(request: NextRequest) {
  let body: { email?: string; password?: string }
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) || body.email.length > 254 || typeof body.password !== 'string' || !body.password || body.password.length > 1024) return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 })
  const user = findUser(body.email)
  if (!user || !verifyPassword(user, body.password)) return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 })
  const token = createSession(user.id)
  const response = NextResponse.json({ user: publicUser(user), token })
  response.cookies.set('juntrax_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 })
  return response
}
