import { useEffect } from 'react';

import { captureException } from '@sentry/nextjs';
import { RotateCcwIcon, TriangleAlertIcon } from 'lucide-react';

import { InsetSection } from '@workspace/layout/components/inset-section';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';

interface ErrorSectionProps {
  error: Error;
  reset: () => void;
}

// Only Takes the Place of the Page, the Sidebar Stays
export function ErrorSection({ error, reset }: ErrorSectionProps) {
  useEffect(() => {
    captureException(error);
  }, [error]);

  return (
    <InsetSection>
      <EmptySection
        icon={TriangleAlertIcon}
        title="Something Went Wrong"
        description="The error has been reported to our team."
      >
        <Button onClick={reset}>
          <RotateCcwIcon />
          Try Again
        </Button>
      </EmptySection>
    </InsetSection>
  );
}
