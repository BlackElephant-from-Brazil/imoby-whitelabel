'use client';

import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Props = React.ComponentProps<typeof Button> & {
  pendingLabel?: string;
};

export function SubmitButton({
  pendingLabel = 'Salvando…',
  children,
  className,
  ...rest
}: Props) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending || rest.disabled}
      className={cn('h-10', className)}
      {...rest}
    >
      {pending ? pendingLabel : children}
    </Button>
  );
}
