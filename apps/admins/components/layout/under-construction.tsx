import { SettingsIcon } from 'lucide-react';

import { InsetSection } from '@workspace/layout/components/inset-section';

export function UnderConstruction() {
  return (
    <InsetSection className="flex flex-col items-center justify-center gap-3">
      <SettingsIcon className="size-14" />
      <p className="text-2xl font-semibold">Under Construction</p>
    </InsetSection>
  );
}
