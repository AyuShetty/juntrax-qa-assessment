import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import JuntraxApp from '@/components/juntrax-app'
import { getUserForToken, listTasks, publicUser } from '@/lib/store'

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const user = getUserForToken(cookieStore.get('juntrax_session')?.value)
  if (!user) redirect('/login')
  return <JuntraxApp mode="dashboard" user={publicUser(user)} initialTasks={listTasks(user.id)} />
}
