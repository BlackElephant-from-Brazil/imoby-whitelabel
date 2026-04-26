import type { Metadata } from 'next';
import { Inter, Cormorant_Garamond } from 'next/font/google';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { publicStorageUrl } from '@/lib/storage/public-url';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const display = Cormorant_Garamond({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await getSiteSettings();
    const title = settings.meta_title || settings.company_name || 'Imoby';
    const description =
      settings.meta_description ||
      'Imobiliária boutique. Curadoria de imóveis para alugar e comprar.';
    const icons = settings.favicon_path
      ? { icon: publicStorageUrl('site', settings.favicon_path) }
      : undefined;
    return { title, description, icons };
  } catch {
    return { title: 'Imoby', description: 'CMS imobiliário' };
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
