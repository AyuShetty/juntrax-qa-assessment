import { NextRequest, NextResponse } from 'next/server'
import { addUser, createSession, publicUser } from '@/lib/store'

export async function POST(request: NextRequest) {
  let body: { name?: string; email?: string; password?: string }
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  const name = body.name?.trim()
  const email = body.email?.trim()
  if (typeof body.name !== 'string' || !name || name.length > 100 || typeof email !== 'string' || !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 1024) return NextResponse.json({ error: 'Enter a valid name, work email, and password with at least 8 characters.' }, { status: 400 })
  const user = addUser(name, email, body.password)
  if (!user) return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
  const token = createSession(user.id)
  const response = NextResponse.json({ user: publicUser(user), token }, { status: 201 })
  response.cookies.set('juntrax_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 })
  return response
}
