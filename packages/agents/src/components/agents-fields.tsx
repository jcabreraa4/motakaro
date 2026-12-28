import { format } from 'date-fns';

import { AgentsExcerpt } from '@workspace/agents/components/agents-excerpt';
import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';

const labels: Record<string, string> = {
  adminIds: 'Assignees',
  clientId: 'Client',
  clientVisible: 'Clients Visible',
  organizationId: 'Organization',
  start: 'Date'
};

interface AgentsFieldsProps {
  fields: Record<string, unknown>;
  records: AgentsRecords;
}

// What the Agent Wants to Save
export function AgentsFields({ fields: { markdown, ...fields }, records: { names, Client } }: AgentsFieldsProps) {
  function describe(field: string, value: unknown): string {
    if (Array.isArray(value)) return value.map((item) => describe(field, item)).join(', ') || 'None';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (value === null || value === '') return 'None';
    if (field === 'start') return format(new Date(String(value).replace(' ', 'T')), 'EEE, MMM dd · HH:mm');
    return names[String(value)] ?? String(value);
  }

  return (
    <div>
      {Object.entries(fields).map(([field, value]) => (
        <DetailRow
          key={field}
          label={labels[field] ?? field[0]!.toUpperCase() + field.slice(1)}
        >
          <span className="wrap-break-word">{field === 'clientId' && Client ? <Client id={String(value)} /> : describe(field, value)}</span>
        </DetailRow>
      ))}
      {typeof markdown === 'string' && markdown && <AgentsExcerpt text={markdown} />}
    </div>
  );
}
