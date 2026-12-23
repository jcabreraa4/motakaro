'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { BuildingIcon, ChevronsUpDown } from 'lucide-react';

import LogoImage from '@workspace/assets/logo.webp';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@workspace/ui/components/command';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@workspace/ui/components/sidebar';
import { Skeleton } from '@workspace/ui/components/skeleton';

import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

const motakaro = { name: 'Motakaro', plan: 'Internal', logo: LogoImage.src };

function TeamSkeleton() {
  return (
    <>
      <Skeleton className="size-8 rounded-lg" />
      <div className="grid flex-1 gap-1">
        <Skeleton className="h-4" />
        <Skeleton className="h-2.5 w-20" />
      </div>
    </>
  );
}

interface TeamDataProps {
  name: string;
  plan: string;
  logo: string;
}

function TeamData({ name, plan, logo }: TeamDataProps) {
  return (
    <>
      <Avatar className="h-8 w-8 rounded-lg">
        <AvatarImage
          src={logo}
          alt={name}
        />
        <AvatarFallback className="rounded-lg">
          <BuildingIcon />
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight select-none">
        <span className="truncate font-medium">{name}</span>
        <span className="truncate text-xs capitalize">{plan}</span>
      </div>
    </>
  );
}

export function SidebarTeam() {
  const router = useRouter();
  const { isMobile } = useSidebar();
  const { slug } = useLocation();
  const { organizations, activeOrganization } = useOrganizations();

  const [open, setOpen] = useState(false);

  const activeTeam = slug ? activeOrganization : motakaro;

  function handleSelect(url: Route) {
    setOpen(false);
    router.push(url);
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="ring-0!"
          onClick={() => setOpen(true)}
        >
          {activeTeam ? (
            <TeamData
              name={activeTeam.name}
              plan={activeTeam.plan}
              logo={activeTeam.logo}
            />
          ) : (
            <TeamSkeleton />
          )}
          <ChevronsUpDown className="ml-auto" />
        </SidebarMenuButton>
        <CommandDialog
          open={open}
          onOpenChange={setOpen}
          onOpenAutoFocus={(e) => isMobile && e.preventDefault()}
          title="Switch Organization"
          description="Search for an organization to open..."
        >
          <Command>
            <CommandInput placeholder="Search..." />
            <CommandList>
              <CommandEmpty>No Organizations Found</CommandEmpty>
              <CommandGroup heading="Internal">
                <CommandItem
                  value="/overview"
                  keywords={[motakaro.name]}
                  data-checked={!slug}
                  onSelect={() => handleSelect('/overview')}
                >
                  <TeamData {...motakaro} />
                </CommandItem>
              </CommandGroup>
              {organizations && organizations.length > 0 && (
                <CommandGroup heading="Organizations">
                  {organizations.map((organization) => (
                    <CommandItem
                      key={organization._id}
                      value={organization.slug}
                      keywords={[organization.name]}
                      data-checked={organization.slug === slug}
                      onSelect={() => handleSelect(`/organizations/${organization.slug}/overview` as Route)}
                    >
                      <TeamData
                        name={organization.name}
                        plan={organization.plan}
                        logo={organization.logo}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </CommandDialog>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
