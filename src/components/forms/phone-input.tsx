'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { fromE164BR, maskPhoneBR, toE164BR } from '@/lib/format/phone';

type Props = {
  /** Name of the hidden input that carries the E.164 string (or empty). */
  name: string;
  /** Initial value in E.164 (+5511999998888) or empty. */
  defaultValue?: string | null;
  id?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
};

export function PhoneInput({
  name,
  defaultValue,
  id,
  placeholder,
  required,
  className,
}: Props) {
  const [display, setDisplay] = useState(fromE164BR(defaultValue));
  const e164 = toE164BR(display);

  return (
    <>
      <input type="hidden" name={name} value={e164 ?? ''} />
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder={placeholder ?? '(11) 99999-9999'}
        required={required}
        value={display}
        onChange={(e) => setDisplay(maskPhoneBR(e.target.value))}
        className={className}
      />
    </>
  );
}
