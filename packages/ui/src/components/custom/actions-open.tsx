import { ExternalLinkIcon } from 'lucide-react';

import { ActionsItem } from '@workspace/ui/components/custom/actions-item';

export function ActionsOpen({ path }: { path: string }) {
  return (
    <ActionsItem
      icon={ExternalLinkIcon}
      label="Open in a new Tab"
      onClick={() => window.open(path, '_blank')}
    />
  );
}
