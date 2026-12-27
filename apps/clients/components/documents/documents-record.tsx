import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { FileTextIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { DocumentsMenu } from '@/components/documents/documents-menu';
import { useOpenRecord } from '@/hooks/use-open-record';

export function DocumentsRecord({ id }: { id: string }) {
  const document = useQuery(api.documents.clientGet, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={document}>
      {(document) => (
        <AgentsRecord
          icon={FileTextIcon}
          title={document.name || 'Untitled Document'}
          description={`Updated ${format(new Date(document.updated), 'MMM dd, HH:mm')}`}
          isStarred={document.clientStarred}
          actions={<DocumentsMenu document={document} />}
          onOpen={() => openRecord('documents', document)}
        />
      )}
    </AgentsLoader>
  );
}
