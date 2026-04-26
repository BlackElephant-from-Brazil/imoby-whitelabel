import type { SiteSettings } from '@/lib/site-settings/get-site-settings';

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const socials: Array<[string | null, string]> = [
    [settings.social_instagram, 'Instagram'],
    [settings.social_facebook, 'Facebook'],
    [settings.social_youtube, 'YouTube'],
    [settings.social_linkedin, 'LinkedIn'],
    [settings.social_tiktok, 'TikTok'],
    [settings.social_x, 'X'],
  ];
  return (
    <footer className="border-t bg-slate-50 py-8 text-sm">
      <div className="container mx-auto grid gap-8 px-4 md:grid-cols-3">
        <div>
          <h3 className="mb-2 font-semibold">{settings.company_name || 'Imobiliária'}</h3>
          {settings.company_address && <p>{settings.company_address}</p>}
          {settings.company_creci && <p>CRECI: {settings.company_creci}</p>}
          {settings.company_cnpj && <p>CNPJ: {settings.company_cnpj}</p>}
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Contato</h3>
          {settings.company_phone && <p>Tel: {settings.company_phone}</p>}
          {settings.company_whatsapp && <p>WhatsApp: {settings.company_whatsapp}</p>}
          {settings.company_email && <p>E-mail: {settings.company_email}</p>}
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Redes sociais</h3>
          <ul className="flex flex-col gap-1">
            {socials
              .filter(([url]) => Boolean(url))
              .map(([url, label]) => (
                <li key={label}>
                  <a href={url ?? '#'} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </div>
      <div className="container mx-auto mt-6 px-4 text-xs text-slate-500">
        © {new Date().getFullYear()} {settings.company_name || 'Imobiliária'}.
      </div>
    </footer>
  );
}
