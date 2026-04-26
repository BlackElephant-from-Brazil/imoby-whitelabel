import { Card } from '@/components/ui/card';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { HeroForm } from './form';

export default async function HeroContentPage() {
  const settings = await getSiteSettings();
  return (
    <Card className="border-border bg-card max-w-3xl p-8 shadow-none">
      <HeroForm
        defaults={{
          hero_title: settings.hero_title,
          hero_subtitle: settings.hero_subtitle,
        }}
      />
    </Card>
  );
}
