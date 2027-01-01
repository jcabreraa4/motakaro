import { Fragment } from 'react';

import { format, parseISO } from 'date-fns';

import { AgentsExcerpt } from '@workspace/agents/components/agents-excerpt';
import { AgentsText } from '@workspace/agents/components/agents-text';
import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';

const labels: Record<string, string> = {
  accountIds: 'Accounts',
  adminIds: 'Assignees',
  clientId: 'Client',
  clientNote: 'Client Note',
  clientStarred: 'Client Starred',
  clientVisible: 'Client Visible',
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

const noteFields = ['note', 'clientNote']; // With Format
const imageFields = ['logo', 'thumbnail'];

const isImage = (value: unknown) => typeof value === 'string' && /^(https:|\w+$)/.test(value); // Others Are Attached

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
  const { currency } = fields;

  function describe(field: string, value: unknown): string {
    if (field === 'twitterThread') return (value as string[]).join('\n\n') || 'None';
    if (Array.isArray(value)) return value.map((item) => describe(field, item)).join(', ') || 'None';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (field === 'organizationId') return value ? (names[String(value)] ?? 'None') : 'Motakaro';
    if (field === 'role') return capitalize(String(value).replace('org:', ''));
    if (value === null || value === '') return 'None';
    if (typeof value === 'number') return new Intl.NumberFormat('en-US', field === 'amount' && currency ? { style: 'currency', currency: String(currency) } : {}).format(value);
    if (field === 'due' || field === 'date') return format(parseISO(String(value)), 'EEE, MMM dd, yyyy');
    if (field === 'start' || field === 'publishAt') return format(new Date(String(value).replace(' ', 'T')), 'EEE, MMM dd · HH:mm');
    if (field === 'currency') return String(value).toUpperCase();
    if (field === 'status' || field === 'source') return capitalize(String(value));
    return names[String(value)] ?? String(value);
  }

  return (
    <div>
      {Object.entries(fields).map(([field, value]) => {
        const Name = fieldNames[field];
        const items = Name ? [value].flat().filter(Boolean).map(toItem) : [];
        const label = labels[field] ?? capitalize(field);

        // Already in the Amount
        if (field === 'currency' && 'amount' in fields) return null;

        if (noteFields.includes(field) && value) {
          return (
            <DetailRow
              key={field}
              label={label}
            >
              <AgentsText
                text={String(value)}
                isStreaming={false}
                className="py-2"
              />
            </DetailRow>
          );
        }

        if (imageFields.includes(field) && isImage(value)) {
          return (
            <DetailRow
              key={field}
              label={label}
            >
              <img
                src={String(value).startsWith('https:') ? String(value) : `/api/multimedia/${value}`}
                alt={label}
                className="my-2 max-h-32 rounded-md border"
              />
            </DetailRow>
          );
        }

        return (
          <DetailRow
            key={field}
            label={label}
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
