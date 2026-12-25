import { DownloadIcon, PenIcon } from 'lucide-react';

import type { Invoice, Organization } from '@workspace/backend/schema';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { InvoicesUpdate } from '@/components/invoices/invoices-update';
import { OrganizationsLink } from '@/components/organizations/organizations-link';

interface InvoicesToolbarProps {
  invoice: Invoice;
  organization?: Organization;
  url: string | null;
}

export function InvoicesToolbar({ invoice, organization, url }: InvoicesToolbarProps) {
  function handleDownload() {
    const link = document.createElement('a');
    link.href = url!;
    link.download = `invoice-${invoice._id}.pdf`;
    link.click();
  }

  return (
    <section className="flex items-center gap-1">
      <InvoicesUpdate invoice={invoice}>
        <ToolbarButton
          icon={PenIcon}
          label="Update"
        />
      </InvoicesUpdate>
      <ToolbarButton
        icon={DownloadIcon}
        label="Download"
        disabled={!url}
        onClick={handleDownload}
      />
      {organization && (
        <OrganizationsLink
          organization={organization}
          className="ml-auto"
        />
      )}
    </section>
  );
}
