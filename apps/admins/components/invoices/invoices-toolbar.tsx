import { FastLink } from '@fast-link/next';
import { BuildingIcon, DownloadIcon, PenIcon } from 'lucide-react';

import type { Invoice, Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Button } from '@workspace/ui/components/button';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { InvoicesUpdate } from '@/components/invoices/invoices-update';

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
        <FastLink
          href={`/motakaro/organizations/${organization._id}`}
          className="ml-auto min-w-0"
        >
          <Button
            variant="ghost"
            className="max-w-full"
          >
            <Avatar size="sm">
              <AvatarImage
                src={organization.logo}
                alt={organization.name}
              />
              <AvatarFallback>
                <BuildingIcon />
              </AvatarFallback>
            </Avatar>
            <span className="truncate">{organization.name}</span>
          </Button>
        </FastLink>
      )}
    </section>
  );
}
