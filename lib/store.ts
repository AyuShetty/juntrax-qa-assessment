import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export type Priority = 'Low' | 'Medium' | 'High'
export type ModuleName = 'PSA Core' | 'HRMS Sync' | 'Cashflow API' | 'Client Delivery'
export type Task = { id: string; title: string; description: string; module: ModuleName; priority: Priority; dueDate: string; completed: boolean; userId: string }
export type User = { id: string; name: string; email: string }
type StoredUser = User & { passwordHash: string; salt: string }

const demoUser: StoredUser = { id: 'demo-user', name: 'Ayush', email: 'demo@ayushetty.me', salt: 'juntrax-demo-salt', passwordHash: scryptSync('Demo@1234', 'juntrax-demo-salt', 64).toString('hex') }
const initialTasks: Omit<Task, 'userId'>[] = [
  { id: 'task-1', title: 'Finalize sprint discovery brief', description: 'Align client stakeholders on acceptance criteria.', module: 'Client Delivery', priority: 'High', dueDate: '2026-12-12', completed: false },
  { id: 'task-2', title: 'Complete cashflow API integration', description: 'Connect forecast endpoints to the reporting layer.', module: 'Cashflow API', priority: 'High', dueDate: '2026-12-15', completed: false },
  { id: 'task-3', title: 'Review HRMS sync mapping', description: 'Validate employee field mappings with operations.', module: 'HRMS Sync', priority: 'Medium', dueDate: '2026-12-18', completed: false },
  { id: 'task-4', title: 'Publish PSA delivery dashboard', description: 'Share weekly delivery metrics with project leads.', module: 'PSA Core', priority: 'Low', dueDate: '2026-12-08', completed: true },
  { id: 'task-5', title: 'Close QA regression checklist', description: 'Confirm critical flows pass across environments.', module: 'Client Delivery', priority: 'Medium', dueDate: '2026-12-07', completed: true },
]

type InMemoryStore = { users: Map<string, StoredUser>; sessions: Map<string, string>; tasks: Task[] }
const globalForJuntrax = globalThis as typeof globalThis & { juntraxStore?: InMemoryStore }
const store = globalForJuntrax.juntraxStore ??= {
  users: new Map<string, StoredUser>([[demoUser.email, demoUser]]),
  sessions: new Map<string, string>(),
  tasks: initialTasks.map((task) => ({ ...task, userId: demoUser.id })),
}

export function ensureDemoUser() {
  store.users.set(demoUser.email, demoUser)
  return demoUser
}

export function publicUser(user: StoredUser): User { return { id: user.id, name: user.name, email: user.email } }
export function findUser(email: string) { return store.users.get(email.toLowerCase()) }
export function addUser(name: string, email: string, password: string) {
  const normalizedEmail = email.toLowerCase()
  if (store.users.has(normalizedEmail)) return null
  const salt = randomBytes(16).toString('hex')
  const user: StoredUser = { id: randomBytes(12).toString('hex'), name, email: normalizedEmail, salt, passwordHash: scryptSync(password, salt, 64).toString('hex') }
  store.users.set(normalizedEmail, user)
  return user
}
export function verifyPassword(user: StoredUser, password: string) {
  const actual = scryptSync(password, user.salt, 64)
  return timingSafeEqual(actual, Buffer.from(user.passwordHash, 'hex'))
}
export function createSession(userId: string) { const token = randomBytes(32).toString('base64url'); store.sessions.set(token, userId); return token }
export function getUserForToken(token: string | undefined) {
  if (!token) return null
  const userId = store.sessions.get(token)
  if (!userId) return null
  return [...store.users.values()].find((user) => user.id === userId) ?? null
}
export function revokeSession(token: string | undefined) { if (token) store.sessions.delete(token) }
export function listTasks(userId: string) { return store.tasks.filter((task) => task.userId === userId) }
export function addTask(input: Omit<Task, 'id' | 'completed' | 'userId'>, userId: string) {
  const task: Task = { ...input, id: randomBytes(12).toString('hex'), completed: false, userId }
  store.tasks = [task, ...store.tasks]
  return task
}
export function updateTask(id: string, userId: string, input: Partial<Omit<Task, 'id' | 'userId'>>) {
  const index = store.tasks.findIndex((task) => task.id === id && task.userId === userId)
  if (index < 0) return null
  store.tasks[index] = { ...store.tasks[index], ...input }
  return store.tasks[index]
}
export function deleteTask(id: string, userId: string) {
  const exists = store.tasks.some((task) => task.id === id && task.userId === userId)
  if (!exists) return false
  store.tasks = store.tasks.filter((task) => task.id !== id || task.userId !== userId)
  return true
}
export function resetTasks(userId: string) {
  store.tasks = store.tasks.filter((task) => task.userId !== userId).concat(initialTasks.map((task) => ({ ...task, id: randomBytes(12).toString('hex'), userId })))
}
export function resetDemoData(activeUserId: string) {
  const demo = ensureDemoUser()
  resetTasks(demo.id)
  if (activeUserId !== demo.id) resetTasks(activeUserId)
}
export const priorities: Priority[] = ['Low', 'Medium', 'High']
export const modules: ModuleName[] = ['PSA Core', 'HRMS Sync', 'Cashflow API', 'Client Delivery']
