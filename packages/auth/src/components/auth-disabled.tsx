import { AuthHeader } from '@workspace/auth/components/auth-header';
import { Field, FieldDescription, FieldGroup } from '@workspace/ui/components/field';

interface AuthDisabledProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export function AuthDisabled({ title, description, children }: AuthDisabledProps) {
  return (
    <FieldGroup>
      <AuthHeader
        title={title}
        description={description}
      />
      <Field>
        <FieldDescription className="text-center select-none">{children}</FieldDescription>
      </Field>
    </FieldGroup>
  );
}
