import { useState } from 'react';

import { useMutation } from 'convex/react';
import { UploadIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { ImportDialog } from '@workspace/crm/components/import-dialog';
import { PeopleFields, emptyPerson } from '@workspace/crm/components/people-fields';
import { type CompanyOption, personColumns } from '@workspace/crm/utils/people-data';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { Button } from '@workspace/ui/components/button';

interface PeopleCreateProps {
  organizationId?: Id<'organizations'>;
  company?: CompanyOption; // Selected from the Start
  children: React.ReactNode;
}

export function PeopleCreate({ organizationId, company, children }: PeopleCreateProps) {
  const createPerson = useMutation(api.people.create);
  const insertPeople = useMutation(api.people.insert);

  const [open, setOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  function handleImport() {
    setOpen(false);
    setIsImporting(true);
  }

  return (
    <>
      <RecordSheet
        noun="Prospect"
        action="create"
        original={{ ...emptyPerson, company: company ?? null }}
        isValid={(info) => !!info.name.trim()}
        onSave={({ company, ...info }) => createPerson({ ...info, companyId: company?._id, organizationId })}
        trigger={children}
        open={open}
        onOpenChange={setOpen}
        secondary={() =>
          !company && (
            <Button
              variant="outline"
              onClick={handleImport}
            >
              <UploadIcon />
              Import CSV
            </Button>
          )
        }
      >
        {(info, setInfo) => (
          <PeopleFields
            info={info}
            setInfo={setInfo}
            organizationId={organizationId}
          />
        )}
      </RecordSheet>
      <ImportDialog
        title="Prospects"
        hint="The prospects that already exist only add their company."
        fields={personColumns}
        open={isImporting}
        onOpenChange={setIsImporting}
        onImport={(people) => insertPeople({ people, organizationId })}
      />
    </>
  );
}
