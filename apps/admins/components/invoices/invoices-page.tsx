'use client';

import dynamic from 'next/dynamic';

import type { Preloaded } from 'convex/react';
import { WalletIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice } from '@workspace/backend/schema';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordPage } from '@workspace/layout/components/record-page';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { InvoicesToolbar } from '@/components/invoices/invoices-toolbar';
import { useInvoice } from '@/hooks/use-invoice';
import { useOrganizations } from '@/hooks/use-organizations';

const RenderPdf = dynamic(() => import('@workspace/render/components/render-pdf').then((m) => m.RenderPdf), { ssr: false });

function InvoicesContent({ invoice }: { invoice: Invoice }) {
  const { organizations } = useOrganizations();

  const organization = organizations?.find((organization) => organization._id === invoice.organizationId);
  const url = useInvoice(invoice, organization);

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <InvoicesToolbar
        invoice={invoice}
        organization={organization}
        url={url}
      />
      <section className="relative min-h-0 flex-1 overflow-y-auto">{url ? <RenderPdf src={url} /> : <GenericLoader />}</section>
    </InsetSection>
  );
}

interface InvoicesPageProps {
  preloaded: Preloaded<typeof api.invoices.get>;
}

export function InvoicesPage({ preloaded }: InvoicesPageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={WalletIcon}
      noun="Invoice"
      title="Invoices"
      path="/motakaro/invoices"
      getName={(invoice) => invoice.name}
    >
      {(invoice) => <InvoicesContent invoice={invoice} />}
    </RecordPage>
  );
}
