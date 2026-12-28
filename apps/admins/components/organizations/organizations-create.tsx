import { useAction } from 'convex/react';
import { ConvexError } from 'convex/values';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { showError } from '@workspace/sentry/utils/show-error';
import { TextField } from '@workspace/ui/components/custom/text-field';

// Lowercase Letters, Digits and Hyphens
function getSlug(name: string) {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Expected Errors Explain What Happened
function handleError(error: unknown) {
  if (error instanceof ConvexError && typeof error.data === 'string') toast.error(error.data);
  else showError(error);
}

export function OrganizationsCreate({ children }: { children: React.ReactNode }) {
  const createOrganization = useAction(api.organizations.create);

  return (
    <RecordSheet
      noun="Organization"
      action="create"
      original={{ name: '', slug: '' }}
      isValid={(info) => !!info.name.trim() && !!info.slug}
      onSave={(info) => createOrganization({ name: info.name.trim(), slug: info.slug })}
      onError={handleError}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          <TextField
            label="Name"
            placeholder="Untitled Organization"
            value={info.name}
            onValueChange={(name) => setInfo({ name, slug: info.slug === getSlug(info.name) ? getSlug(name) : info.slug })} // Slug Follows the Name Until Edited
          />
          <TextField
            label="Slug"
            placeholder="untitled-organization"
            value={info.slug}
            onValueChange={(slug) => setInfo({ ...info, slug })}
          />
        </>
      )}
    </RecordSheet>
  );
}
