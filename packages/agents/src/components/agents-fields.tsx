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
  companyId: 'Company',
  content: 'Text',
  fileIds: 'Files',
  linkedin: 'LinkedIn',
  organizationId: 'Organization',
  publishAt: 'Publish',
  start: 'Date',
  twitterContent: 'Text for X'
};

interface AgentsFieldsProps {
  fields: Record<string, unknown>;
  records: AgentsRecords;
}

// What the Agent Wants to Save
export function AgentsFields({ fields: { markdown, ...fields }, records: { names, fieldNames } }: AgentsFieldsProps) {
  function describe(field: string, value: unknown): string {
    if (Array.isArray(value)) return value.map((item) => describe(field, item)).join(', ') || 'None';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (value === null || value === '') return 'None';
    if (value === 'now') return 'Now';
    if (field === 'start' || field === 'publishAt') return format(new Date(String(value).replace(' ', 'T')), 'EEE, MMM dd · HH:mm');
    return names[String(value)] ?? String(value);
  }

  return (
    <div>
      {Object.entries(fields).map(([field, value]) => {
        const Name = fieldNames[field];
        const ids = Name ? [value].flat().filter(Boolean).map(String) : [];

        return (
          <DetailRow
            key={field}
            label={labels[field] ?? field[0]!.toUpperCase() + field.slice(1)}
          >
            <span className="wrap-break-word whitespace-pre-line">
              {Name && ids.length
                ? ids.map((id, index) => (
                    <Fragment key={id}>
                      {index > 0 && ', '}
                      <Name id={id} />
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
