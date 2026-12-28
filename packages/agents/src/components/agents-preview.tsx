import type { EveToolPart } from 'eve/react';

import { AgentsFields } from '@workspace/agents/components/agents-fields';
import { AgentsRecords } from '@workspace/agents/components/agents-records';
import type { AgentsRecords as Records } from '@workspace/agents/utils/agents-records';

type RecordFields = Record<string, unknown> & { section: string };

interface RecordInput {
  section?: string;
  id?: string;
  record?: RecordFields;
  reason?: string;
  change?: { markdown?: string; from?: string; to?: string };
}

const recordTools = ['create_record', 'update_record', 'remove_record', 'write_text'];

interface AgentsPreviewProps {
  part: EveToolPart;
  records: Records;
}

// Shows the Real Record, Not What the Agent Says About It
export function AgentsPreview({ part, records }: AgentsPreviewProps) {
  if (!recordTools.includes(part.name)) return null;

  const { id, record, reason, change, ...input } = part.input as RecordInput;
  const { section, ...fields } = record ?? { section: input.section!, reason, markdown: change?.markdown };
  const written = Object.entries(fields).filter(([, value]) => value !== undefined && (id || String(value))); // Empty Ones Only Matter in Changes

  const Preview = records.previews?.[section];

  return (
    <div className="flex basis-full flex-col gap-2">
      {id && (
        <AgentsRecords
          records={records}
          refs={[{ section, id }]}
        />
      )}
      {id && Preview && <Preview id={id} />}
      {id && change?.from && (
        <records.Excerpt
          id={id}
          from={change.from}
          to={change.to}
        />
      )}
      <AgentsFields
        fields={Object.fromEntries(written)}
        records={records}
      />
    </div>
  );
}
