'use client';

import { useState, useId } from 'react';
import { Input } from '@/components/ui/input';
import { formatBRL, maskBRL, parseBRL } from '@/lib/format/brl';

type Props = {
  /** Name of the hidden input that carries the parsed numeric value (in BRL units, decimal). */
  name: string;
  /** Initial numeric value. */
  defaultValue?: number | null;
  placeholder?: string;
  required?: boolean;
  className?: string;
};

export function MoneyInput({ name, defaultValue, placeholder, required, className }: Props) {
  const id = useId();
  const [display, setDisplay] = useState(defaultValue != null ? formatBRL(defaultValue) : '');
  const numericValue = parseBRL(display);

  return (
    <>
      <input type="hidden" name={name} value={numericValue ?? ''} />
      <Input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder ?? 'R$ 0,00'}
        required={required}
        value={display}
        onChange={(e) => setDisplay(maskBRL(e.target.value))}
        className={className}
      />
    </>
  );
}
