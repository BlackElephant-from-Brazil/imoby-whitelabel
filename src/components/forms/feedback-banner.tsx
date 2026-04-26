import { AlertCircle, CheckCircle2 } from 'lucide-react';

type Props = { error?: string; success?: boolean; successMessage?: string };

export function FeedbackBanner({
  error,
  success,
  successMessage = 'Atualizado com sucesso.',
}: Props) {
  if (error) {
    return (
      <div className="border-destructive/40 bg-destructive/5 text-destructive flex items-start gap-2 border px-3 py-2.5 text-sm">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }
  if (success) {
    return (
      <div className="text-foreground border-border bg-muted flex items-start gap-2 border px-3 py-2.5 text-sm">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{successMessage}</span>
      </div>
    );
  }
  return null;
}
