import { useState } from 'react';

import { useMutation } from 'convex/react';
import { UploadIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { CompaniesFields, emptyCompany } from '@workspace/crm/components/companies-fields';
import { ImportDialog } from '@workspace/crm/components/import-dialog';
import { companyColumns } from '@workspace/crm/utils/companies-data';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';

interface CompaniesCreateProps {
  organizationId?: Id<'organizations'>;
  children: React.ReactNode;
}

export function CompaniesCreate({ organizationId, children }: CompaniesCreateProps) {
  const createCompany = useMutation(api.companies.create);
  const insertCompanies = useMutation(api.companies.insert);

  const [open, setOpen] = useState(false);
  const [importing, setImporting] = useState(false);

  function handleImport() {
    setOpen(false);
    setImporting(true);
  }

  return (
    <>
      <RecordSheet
        noun="Company"
        action="create"
        original={emptyCompany}
        isValid={(info) => !!info.name.trim()}
        onSave={(info) => createCompany({ ...info, organizationId })}
        onError={showConvexError}
        trigger={children}
        open={open}
        onOpenChange={setOpen}
        secondary={
          <Button
            variant="outline"
            onClick={handleImport}
          >
            <UploadIcon />
            Import CSV
          </Button>
        }
      >
        {(info, setInfo) => (
          <CompaniesFields
            info={info}
            setInfo={setInfo}
          />
        )}
      </RecordSheet>
      <ImportDialog
        title="Companies"
        fields={companyColumns}
        open={importing}
        onOpenChange={setImporting}
        onImport={(companies) => insertCompanies({ companies, organizationId })}
      />
    </>
  );
}
