import { EyeIcon, ShieldCheckIcon, ZapIcon } from 'lucide-react';

import { showError } from '@workspace/sentry/utils/show-error';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';

const permissions = {
  read: { label: 'Read Only', description: 'Finds and answers, never changes anything.', icon: EyeIcon },
  ask: { label: 'Ask First', description: 'Asks before deleting or reaching others.', icon: ShieldCheckIcon },
  full: { label: 'Full Access', description: 'Does everything without asking.', icon: ZapIcon }
};

export type Permission = keyof typeof permissions;

interface AgentsPermissionProps {
  permission?: Permission;
  onPermission: (permission: Permission) => Promise<unknown>;
}

// What the Agent Does Without Asking
export function AgentsPermission({ permission = 'ask', onPermission }: AgentsPermissionProps) {
  const { label, icon: Icon } = permissions[permission];

  return (
    <Select
      value={permission}
      onValueChange={(value: Permission) => onPermission(value).catch(showError)}
    >
      <SelectTrigger
        size="sm"
        aria-label="Permission"
        className="cursor-pointer"
      >
        <SelectValue>
          <Icon />
          {label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start">
        <SelectGroup>
          {Object.entries(permissions).map(([value, { label, description, icon: Icon }]) => (
            <SelectItem
              key={value}
              value={value}
            >
              <Icon />
              <div>
                <p>{label}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
