import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import AdminOpsDesk from '@/components/AdminOpsDesk';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function AdminShopPage() {
  const session = await getSession();
  if (!session.isLoggedIn) redirect('/admin');
  return <AdminOpsDesk />;
}
