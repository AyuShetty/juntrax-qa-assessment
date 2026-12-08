import { NextRequest, NextResponse } from 'next/server'
import { addTask, ensureDemoUser, getUserForToken, listTasks, modules, priorities } from '@/lib/store'

function authenticated(request: NextRequest) {
  const bearer = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  return getUserForToken(request.cookies.get('juntrax_session')?.value ?? bearer)
}
export async function GET(request: NextRequest) {
  const user = authenticated(request) ?? ensureDemoUser()
  const params = request.nextUrl.searchParams
  const search = params.get('search') ?? ''
  const status = params.get('status') ?? 'all'
  const priority = params.get('priority') ?? 'all'
  if (!['all', 'pending', 'completed'].includes(status) || (priority !== 'all' && !priorities.some((item) => item === priority))) return NextResponse.json({ error: 'Invalid filter.' }, { status: 400 })
  const filtered = listTasks(user.id).filter((task) => (!search || `${task.title} ${task.description}`.includes(search)) && (status === 'all' || (status === 'completed') === task.completed) && (priority === 'all' || task.priority === priority))
  return NextResponse.json({ tasks: filtered })
}
export async function POST(request: NextRequest) {
  const user = authenticated(request)
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  let body: { title?: string; description?: string; module?: string; priority?: string; dueDate?: string }
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  if (typeof body.title !== 'string' || !modules.includes(body.module as never) || !priorities.includes(body.priority as never) || (body.description !== undefined && (typeof body.description !== 'string' || body.description.length > 2000)) || (body.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate))) return NextResponse.json({ error: 'Enter a valid title, module, priority, and due date.' }, { status: 400 })
  const task = addTask({ title: body.title, description: body.description ?? '', module: body.module as never, priority: body.priority as never, dueDate: body.dueDate ?? '' }, user.id)
  return NextResponse.json({ task }, { status: 201 })
}
