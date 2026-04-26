import { ConteudoTabs } from './tabs';

export default function ConteudoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-foreground/55 mb-1 text-xs font-medium tracking-[0.18em] uppercase">
          Conteúdo do site
        </p>
        <h1 className="font-display text-3xl tracking-tight">Edição de páginas</h1>
        <p className="text-foreground/60 mt-2 max-w-2xl text-sm">
          Atualize textos, imagens e dados da empresa exibidos no site público. As alterações
          aparecem imediatamente para os visitantes após salvar.
        </p>
      </div>
      <ConteudoTabs />
      <div>{children}</div>
    </div>
  );
}
