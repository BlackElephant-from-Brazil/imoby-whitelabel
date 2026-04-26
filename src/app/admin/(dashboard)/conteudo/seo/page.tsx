import { Card } from '@/components/ui/card';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { SeoForm } from './form';

export default async function SeoContentPage() {
  const settings = await getSiteSettings();
  return (
    <Card className="border-border bg-card max-w-3xl p-8 shadow-none">
      <SeoForm
        defaults={{
          meta_title: settings.meta_title,
          meta_description: settings.meta_description,
          favicon_path: settings.favicon_path,
        }}
      />
    </Card>
  );
}
