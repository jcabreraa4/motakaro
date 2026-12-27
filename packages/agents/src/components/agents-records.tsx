import type { RecordRef, AgentsRecords as Records } from '@workspace/agents/utils/agents-records';
import { ItemGroup } from '@workspace/ui/components/item';

interface AgentsRecordsProps {
  records: Records;
  refs: RecordRef[];
}

export function AgentsRecords({ records, refs }: AgentsRecordsProps) {
  if (refs.length === 0) return null;

  return (
    <ItemGroup>
      {refs.map(({ section, id }) => {
        const Record = records.sections[section];
        return (
          Record && (
            <Record
              key={id}
              id={id}
            />
          )
        );
      })}
    </ItemGroup>
  );
}
