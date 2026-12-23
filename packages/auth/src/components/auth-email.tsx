import { RefreshCwIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { Field, FieldLabel } from '@workspace/ui/components/field';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@workspace/ui/components/input-otp';

interface AuthEmailProps {
  value: string;
  onChange: (value: string) => void;
  onResend: () => void;
}

export function AuthEmail({ value, onChange, onResend }: AuthEmailProps) {
  return (
    <Field>
      <div className="flex items-end justify-between">
        <FieldLabel htmlFor="code">Verification Code</FieldLabel>
        <Button
          size="xs"
          type="button"
          variant="outline"
          onClick={onResend}
        >
          <RefreshCwIcon />
          Resend Code
        </Button>
      </div>
      <InputOTP
        required
        name="code"
        maxLength={6}
        value={value}
        onChange={onChange}
      >
        <InputOTPGroup className="w-full *:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-full *:data-[slot=input-otp-slot]:text-xl">
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator className="mx-2" />
        <InputOTPGroup className="w-full *:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-full *:data-[slot=input-otp-slot]:text-xl">
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    </Field>
  );
}
