import type { Organization } from '@workspace/backend/schema';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';

const variants = {
  inactive: 'outline',
  rollout: 'motakaro',
  scaling: 'default'
} as const;

export function OrganizationsStatus({ plan }: { plan: Organization['plan'] }) {
  return (
    <StatusBadge
      status={plan}
      variant={variants[plan]}
    />
  );
}
