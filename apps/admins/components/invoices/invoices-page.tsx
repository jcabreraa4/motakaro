'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { WalletIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { InvoicesToolbar } from '@/components/invoices/invoices-toolbar';
import { useInvoice } from '@/hooks/use-invoice';
import { useOrganizations } from '@/hooks/use-organizations';

const RenderPdf = dynamic(() => import('@workspace/render/components/render-pdf').then((m) => m.RenderPdf), { ssr: false });

interface InvoicesPageProps {
  preloaded: Preloaded<typeof api.invoices.get>;
}

export function InvoicesPage({ preloaded }: InvoicesPageProps) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <InvoicesLoaded preloaded={preloaded} />;
}

function InvoicesLoaded({ preloaded }: InvoicesPageProps) {
  const { setBreadcrumbs } = useHeader();
  const { organizations } = useOrganizations();

  const invoice = usePreloadedQuery(preloaded);
  const organization = organizations?.find((organization) => organization._id === invoice?.organizationId);
  const url = useInvoice(invoice, organization);

  useEffect(() => {
    if (invoice) setBreadcrumbs([{ text: invoice.name }]);
    else setBreadcrumbs([{ text: '404 Not Found' }]);
    return () => setBreadcrumbs([]);
  }, [invoice, setBreadcrumbs]);

  if (!invoice) {
    return (
      <InsetSection>
        <EmptySection
          icon={WalletIcon}
          title="404 Not Found"
          description="The invoice record could not be found."
        >
          <FastLink href="/motakaro/invoices">
            <Button>
              <WalletIcon />
              Check Invoices
            </Button>
          </FastLink>
        </EmptySection>
      </InsetSection>
    );
  }

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-5">
      <InvoicesToolbar
        invoice={invoice}
        organization={organization}
        url={url}
      />
      <section className="relative min-h-0 flex-1 overflow-y-auto">{url ? <RenderPdf src={url} /> : <GenericLoader />}</section>
    </InsetSection>
  );
}
