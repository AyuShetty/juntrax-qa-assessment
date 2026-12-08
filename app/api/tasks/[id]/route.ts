import { NextRequest, NextResponse } from 'next/server'
import { deleteTask, getUserForToken, modules, priorities, updateTask } from '@/lib/store'

function authenticated(request: NextRequest) {
  const bearer = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  return getUserForToken(request.cookies.get('juntrax_session')?.value ?? bearer)
}
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = authenticated(request)
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  const { id } = await params
  let body: Record<string, unknown>
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  const allowed = ['title', 'description', 'module', 'priority', 'dueDate', 'completed']
  if (Object.keys(body).some((key) => !allowed.includes(key)) || (body.title !== undefined && typeof body.title !== 'string') || (body.description !== undefined && (typeof body.description !== 'string' || body.description.length > 2000)) || (body.module !== undefined && !modules.includes(body.module as never)) || (body.priority !== undefined && !priorities.includes(body.priority as never)) || (body.dueDate !== undefined && typeof body.dueDate !== 'string') || (body.completed !== undefined && typeof body.completed !== 'boolean')) return NextResponse.json({ error: 'Invalid task fields.' }, { status: 400 })
  const task = updateTask(id, user.id, body as never)
  return task ? NextResponse.json({ task }) : NextResponse.json({ error: 'Task not found.' }, { status: 404 })
}
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = authenticated(request)
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  const { id } = await params
  return deleteTask(id, user.id) ? NextResponse.json({ deletedId: id }) : NextResponse.json({ error: 'Task not found.' }, { status: 404 })
}
