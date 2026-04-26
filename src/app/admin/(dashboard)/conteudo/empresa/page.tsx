import { Card } from '@/components/ui/card';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { EmpresaForm } from './form';

export default async function EmpresaContentPage() {
  const settings = await getSiteSettings();
  return (
    <Card className="border-border bg-card max-w-4xl p-8 shadow-none">
      <EmpresaForm
        defaults={{
          company_name: settings.company_name,
          company_phone: settings.company_phone,
          company_whatsapp: settings.company_whatsapp,
          company_email: settings.company_email,
          company_address: settings.company_address,
          company_cnpj: settings.company_cnpj,
          company_creci: settings.company_creci,
          company_logo_path: settings.company_logo_path,
        }}
      />
    </Card>
  );
}
