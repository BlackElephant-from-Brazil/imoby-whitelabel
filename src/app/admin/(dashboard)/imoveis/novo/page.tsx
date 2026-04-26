import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PropertyForm } from '../[id]/property-form';

export default function NovoImovelPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/imoveis"
          className="text-foreground/55 hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] uppercase"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Imóveis
        </Link>
        <h1 className="font-display mt-2 text-3xl tracking-tight">Novo imóvel</h1>
        <p className="text-foreground/60 mt-2 text-sm">
          Preencha as informações em cada aba e salve. Você pode publicar agora ou deixar como
          rascunho.
        </p>
      </div>
      <PropertyForm initial={null} />
    </div>
  );
}
