import { NextRequest, NextResponse } from 'next/server'
import { getUserForToken, resetDemoData } from '@/lib/store'

export async function POST(request: NextRequest) {
  const bearer = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  const user = getUserForToken(request.cookies.get('juntrax_session')?.value ?? bearer)
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  resetDemoData(user.id)
  return NextResponse.json({ message: 'Demo tasks reset.' })
}
