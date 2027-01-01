import { Fragment } from 'react';

import { format } from 'date-fns';

import { AgentsExcerpt } from '@workspace/agents/components/agents-excerpt';
import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';

const labels: Record<string, string> = {
  accountIds: 'Accounts',
  adminIds: 'Assignees',
  clientId: 'Client',
  clientVisible: 'Clients Visible',
  content: 'Text',
  fileIds: 'Files',
  linkedin: 'LinkedIn',
  lostReason: 'Reason',
  organizationId: 'Organization',
  personId: 'Prospect',
  publishAt: 'Publish',
  start: 'Date',
  twitterContent: 'Text for X',
  twitterThread: 'Thread'
};

function capitalize(text: string) {
  return text[0]!.toUpperCase() + text.slice(1);
}

// Only Companies Have a Role
function toItem(value: unknown) {
  return typeof value === 'object' ? (value as { id: string; role?: string }) : { id: String(value), role: undefined };
}

interface AgentsFieldsProps {
  fields: Record<string, unknown>;
  records: AgentsRecords;
}

// Fields to Save
export function AgentsFields({ fields: { markdown, ...fields }, records: { names, fieldNames } }: AgentsFieldsProps) {
  function describe(field: string, value: unknown): string {
    if (field === 'twitterThread') return (value as string[]).join('\n\n') || 'None';
    if (Array.isArray(value)) return value.map((item) => describe(field, item)).join(', ') || 'None';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (value === null || value === '') return 'None';
    if (field === 'start' || field === 'publishAt') return format(new Date(String(value).replace(' ', 'T')), 'EEE, MMM dd · HH:mm');
    if (field === 'status' || field === 'source') return capitalize(String(value));
    return names[String(value)] ?? String(value);
  }

  return (
    <div>
      {Object.entries(fields).map(([field, value]) => {
        const Name = fieldNames[field];
        const items = Name ? [value].flat().filter(Boolean).map(toItem) : [];

        return (
          <DetailRow
            key={field}
            label={labels[field] ?? capitalize(field)}
          >
            <span className="wrap-break-word whitespace-pre-line">
              {Name && items.length
                ? items.map(({ id, role }, index) => (
                    <Fragment key={id}>
                      {index > 0 && ', '}
                      <Name id={id} />
                      {role && ` (${role})`}
                    </Fragment>
                  ))
                : describe(field, value)}
            </span>
          </DetailRow>
        );
      })}
      {typeof markdown === 'string' && markdown && <AgentsExcerpt text={markdown} />}
    </div>
  );
}
