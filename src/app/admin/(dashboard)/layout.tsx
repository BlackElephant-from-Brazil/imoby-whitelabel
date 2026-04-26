import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/get-session';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AdminTopbar } from '@/components/admin/admin-topbar';

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect('/admin/login');
  }
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <AdminTopbar companyName={settings.company_name} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
