import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type Props = {
  label: string;
  htmlFor: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function FieldShell({ label, htmlFor, hint, required, className, children }: Props) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-xs font-medium tracking-wide uppercase"
      >
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {hint && <p className="text-foreground/55 text-xs">{hint}</p>}
    </div>
  );
}
