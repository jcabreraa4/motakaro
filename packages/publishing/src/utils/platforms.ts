import type { Account } from '@workspace/backend/schema';
import type { Option } from '@workspace/ui/lib/find-option';

export const platforms: Option<Account['platform']>[] = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'twitter', label: 'X (Twitter)' }
];
