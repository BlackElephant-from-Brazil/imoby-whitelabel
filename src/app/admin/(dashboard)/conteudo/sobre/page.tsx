import { Card } from '@/components/ui/card';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { SobreForm } from './form';

export default async function SobreContentPage() {
  const settings = await getSiteSettings();
  return (
    <Card className="border-border bg-card max-w-4xl p-8 shadow-none">
      <SobreForm
        defaults={{
          about_title: settings.about_title,
          about_body: settings.about_body,
          about_image_path: settings.about_image_path,
        }}
      />
    </Card>
  );
}
