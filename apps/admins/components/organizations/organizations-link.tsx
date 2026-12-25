import { FastLink } from '@fast-link/next';
import { BuildingIcon } from 'lucide-react';

import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Button } from '@workspace/ui/components/button';
import { cn } from '@workspace/ui/lib/utils';

interface OrganizationsLinkProps {
  organization: Organization;
  className?: string;
}

export function OrganizationsLink({ organization, className }: OrganizationsLinkProps) {
  return (
    <FastLink
      href={`/motakaro/organizations/${organization._id}`}
      className={cn('min-w-0', className)}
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
  );
}
