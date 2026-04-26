import { Card } from '@/components/ui/card';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { RedesForm } from './form';

export default async function RedesPage() {
  const settings = await getSiteSettings();
  return (
    <Card className="border-border bg-card max-w-3xl p-8 shadow-none">
      <RedesForm
        defaults={{
          social_instagram: settings.social_instagram,
          social_facebook: settings.social_facebook,
          social_youtube: settings.social_youtube,
          social_linkedin: settings.social_linkedin,
          social_tiktok: settings.social_tiktok,
          social_x: settings.social_x,
        }}
      />
    </Card>
  );
}
