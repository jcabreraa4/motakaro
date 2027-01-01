import { useAction, useMutation } from 'convex/react';
import { format } from 'date-fns';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { DetailField } from '@workspace/ui/components/custom/detail-field';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { getFieldLink } from '@workspace/ui/lib/field-link';

// Main Ones on Mobile
export const clientFields = [
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567', isMain: true },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/username', isMain: false },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username', isMain: false }
] as const;

export function ClientsDetails({ client }: { client: Client }) {
  const updateClient = useMutation(api.clients.update);
  const renameClient = useAction(api.clients.rename);

  function handleRename(data: Partial<Pick<Client, 'name' | 'surname'>>) {
    renameClient({ clerkId: client.clerkId, name: client.name, surname: client.surname, ...data })
      .then(() => toast.success('Client renamed successfully.'))
      .catch(showConvexError);
  }

  function handleUpdate(data: Partial<Pick<Client, (typeof clientFields)[number]['key']>>) {
    updateClient({ id: client._id, ...data }).catch(showConvexError);
  }

  return (
    <>
      <DetailField
        required
        label="Name"
        value={client.name}
        onSave={(name) => handleRename({ name })}
      />
      <DetailField
        label="Surname"
        value={client.surname}
        onSave={(surname) => handleRename({ surname })}
      />
      <DetailRow
        label="Email"
        link={getFieldLink('email', client.email)}
      >
        <p className="truncate px-2">{client.email}</p>
      </DetailRow>
      {clientFields.map(({ key, label }) => (
        <DetailField
          key={key}
          label={label}
          value={client[key]}
          link={getFieldLink(key, client[key])}
          onSave={(value) => handleUpdate({ [key]: value })}
        />
      ))}
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(client._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
    </>
  );
}
