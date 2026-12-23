'use client';

import { FastLink } from '@fast-link/next';
import { Building2Icon } from 'lucide-react';

import { InsetSection } from '@workspace/layout/components/inset-section';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isInternal } = useLocation();
  const { organizations, activeOrganization } = useOrganizations();

  if (isInternal) return children;

  if (!organizations) return <GenericLoader />;

  if (!activeOrganization) {
    return (
      <InsetSection>
        <EmptySection
          icon={Building2Icon}
          title="404 Not Found"
          description="The organization record could not be found."
        >
          <FastLink href="/motakaro/organizations">
            <Button>
              <Building2Icon />
              Check Organizations
            </Button>
          </FastLink>
        </EmptySection>
      </InsetSection>
    );
  }

  return children;
}
