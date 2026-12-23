'use client';

import type { Route } from 'next';
import { useTheme } from 'next-themes';
import { Fragment } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { GhostIcon, MoonIcon, SunIcon, UserRoundIcon } from 'lucide-react';

import { useAgents } from '@workspace/agents/hooks/use-agents';
import { api } from '@workspace/backend/_generated/api';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@workspace/ui/components/breadcrumb';
import { Button } from '@workspace/ui/components/button';
import { Separator } from '@workspace/ui/components/separator';
import { SidebarTrigger } from '@workspace/ui/components/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/components/tooltip';
import { cn } from '@workspace/ui/lib/utils';

import { NotificationsPopover } from '@/components/notifications/notifications-popover';
import { useLocation } from '@/hooks/use-location';

function HeaderBreadcrumb() {
  const { base, section } = useLocation();
  const { breadcrumbs } = useHeader();

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <FastLink href={`${base}/${section}` as Route}>
            <BreadcrumbPage className="font-medium capitalize select-none">{section}</BreadcrumbPage>
          </FastLink>
        </BreadcrumbItem>
        {breadcrumbs.map((item, index) => (
          <Fragment key={index}>
            <BreadcrumbSeparator className="hidden lg:block" />
            <BreadcrumbItem className={cn('hidden select-none lg:block', item.href && 'cursor-pointer')}>
              {item.href ? (
                <FastLink href={item.href as Route}>
                  <BreadcrumbPage>{item.text}</BreadcrumbPage>
                </FastLink>
              ) : (
                <BreadcrumbPage>{item.text}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function UserPresence({ className }: { className?: string }) {
  const { userId, isLoaded } = useAuth();

  const admins = useQuery(api.admins.list, isLoaded ? { filter: 'actives' } : 'skip');
  const filteredAdmins = admins?.filter((admin) => admin.clerkId !== userId);

  if (!filteredAdmins || filteredAdmins.length === 0) return null;

  return (
    <>
      <div className={cn('flex items-center gap-2', className)}>
        {filteredAdmins.map((admin) => (
          <Tooltip key={admin._id}>
            <TooltipTrigger asChild>
              <Avatar size="sm">
                <AvatarImage
                  src={admin.avatar}
                  alt={admin.name}
                  className="overflow-hidden"
                />
                <AvatarFallback className="overflow-hidden">
                  <UserRoundIcon className="size-5" />
                </AvatarFallback>
                <AvatarBadge className="bg-green-600" />
              </Avatar>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>{`${admin.name} ${admin.surname}`}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      <Separator
        orientation="vertical"
        className={cn('ml-2 data-vertical:h-4 data-vertical:self-auto', className)}
      />
    </>
  );
}

function ThemeButton({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      size="icon-sm"
      variant="ghost"
      className={className}
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
    >
      <SunIcon className="hidden size-5 dark:block" />
      <MoonIcon className="size-5 dark:hidden" />
    </Button>
  );
}

function AgentsButton({ className }: { className?: string }) {
  const { open, setOpen } = useAgents();

  return (
    <>
      {!open && (
        <Button
          size="icon-sm"
          variant="ghost"
          className={className}
          onClick={() => setOpen(true)}
        >
          <GhostIcon className="size-5" />
        </Button>
      )}
    </>
  );
}

export function InsetHeader() {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b bg-sidebar px-3 md:h-16 md:bg-transparent md:px-4 print:hidden">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-vertical:h-4 data-vertical:self-auto"
        />
        <HeaderBreadcrumb />
      </div>
      <div className="flex items-center gap-2">
        <UserPresence className="hidden select-none 2xl:flex" />
        <div className="flex gap-2">
          <NotificationsPopover className="hidden md:flex" />
          <ThemeButton className="hidden xl:flex" />
          <AgentsButton />
        </div>
      </div>
    </header>
  );
}
