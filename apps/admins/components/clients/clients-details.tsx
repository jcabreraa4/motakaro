import { useAction, useMutation } from 'convex/react';
import { format } from 'date-fns';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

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
      .catch(showError);
  }

  function handleUpdate(data: Partial<Pick<Client, (typeof clientFields)[number]['key']>>) {
    updateClient({ id: client._id, ...data }).catch(showError);
  }

  return (
    <section className="flex flex-col gap-0.5">
      <DetailRow label="Email">
        <p className="truncate px-2">{client.email}</p>
      </DetailRow>
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(client._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
      <DetailRow label="Name">
        <InlineField
          required
          label="Name"
          value={client.name}
          placeholder="Add Name"
          onSave={(name) => handleRename({ name })}
        />
      </DetailRow>
      <DetailRow label="Surname">
        <InlineField
          label="Surname"
          value={client.surname}
          placeholder="Add Surname"
          onSave={(surname) => handleRename({ surname })}
        />
      </DetailRow>
      {clientFields.map(({ key, label }) => (
        <DetailRow
          key={key}
          label={label}
        >
          <InlineField
            label={label}
            value={client[key]}
            placeholder={`Add ${label}`}
            onSave={(value) => handleUpdate({ [key]: value })}
          />
        </DetailRow>
      ))}
    </section>
  );
}
