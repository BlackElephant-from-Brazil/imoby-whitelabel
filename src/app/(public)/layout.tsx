import { Suspense } from 'react';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { SiteHeader } from '@/components/public/site-header';
import { SiteFooter } from '@/components/public/site-footer';
import { AnalyticsTracker } from '@/components/public/analytics-tracker';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={null}>
        <AnalyticsTracker />
      </Suspense>
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}
