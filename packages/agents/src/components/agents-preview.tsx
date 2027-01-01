import type { EveToolPart } from 'eve/react';

import { AgentsFields } from '@workspace/agents/components/agents-fields';
import { AgentsImport, type ImportItem } from '@workspace/agents/components/agents-import';
import { AgentsRecords } from '@workspace/agents/components/agents-records';
import type { AgentsRecords as Records } from '@workspace/agents/utils/agents-records';

type RecordFields = Record<string, unknown> & { section: string };

interface RecordInput {
  section?: string;
  id?: string;
  ids?: string[];
  record?: RecordFields;
  reason?: string;
  change?: { markdown?: string; from?: string; to?: string };
}

interface EmailInput {
  to: string[];
  subject: string;
  text: string;
  files: { name: string }[];
}

// Already in the Question or the Chat
function isAsked(section: string, field: string, value: unknown) {
  return field === 'findContact' || (section === 'multimedia' && ['source', 'path'].includes(field)) || (field === 'publishAt' && (value === 'now' || value === null));
}

interface AgentsPreviewProps {
  part: EveToolPart;
  records: Records;
}

// Shows the Real Record
export function AgentsPreview({ part, records }: AgentsPreviewProps) {
  const ToolPreview = records.toolPreviews?.[part.name];
  if (ToolPreview) return <ToolPreview input={part.input} />;

  if (part.name === 'send_email') {
    const { to, subject, text, files } = part.input as EmailInput;

    return (
      <div className="flex flex-col gap-2">
        <AgentsFields
          fields={{ to, subject, ...(files.length && { files: files.map(({ name }) => name) }) }}
          records={records}
        />
        <p className="max-h-64 overflow-y-auto rounded-md border p-3 whitespace-pre-line">{text}</p>
      </div>
    );
  }

  const { id, ids = id ? [id] : [], record, reason, change, ...input } = part.input as RecordInput;
  const { section, items, ...fields } = record ?? { section: input.section!, reason: reason || undefined, markdown: change?.markdown };
  const isChange = ids.length > 0;
  const only = ids.length === 1 ? ids[0] : undefined;
  const written = Object.entries(fields).filter(([field, value]) => value !== undefined && !isAsked(section, field, value) && (isChange || (value !== '' && value !== false))); // Empty Only in Changes

  const Preview = records.previews?.[section];

  return (
    <div className="flex flex-col gap-2">
      {isChange && (
        <div className="max-h-96 overflow-y-auto">
          <AgentsRecords
            records={records}
            refs={ids.map((id) => ({ section, id }))}
          />
        </div>
      )}
      {only && Preview && <Preview id={only} />}
      {only && change?.from && (
        <records.Excerpt
          id={only}
          from={change.from}
          to={change.to}
        />
      )}
      {Array.isArray(items) && <AgentsImport items={items as ImportItem[]} />}
      {written.length > 0 && (
        <AgentsFields
          fields={Object.fromEntries(written)}
          records={records}
        />
      )}
    </div>
  );
}
