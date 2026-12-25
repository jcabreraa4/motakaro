'use client';

import { useTheme } from 'next-themes';
import Link from 'next/link';
import { useEffect } from 'react';

import { useAuth, useClerk } from '@clerk/nextjs';
import { dark } from '@clerk/themes';
import { setUser } from '@sentry/nextjs';
import { useMutation, useQuery } from 'convex/react';
import { BellIcon, ChevronsUpDown, CircleUserIcon, LogOutIcon, MoonIcon, SunIcon, UserRoundIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import { showError } from '@workspace/sentry/utils/show-error';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@workspace/ui/components/sidebar';
import { cn } from '@workspace/ui/lib/utils';

interface UserDataProps extends SidebarUserProps {
  className?: string;
}

function UserData({ name, email, avatar, className }: UserDataProps) {
  return (
    <>
      <Avatar>
        <AvatarImage
          src={avatar}
          alt={name}
          className="overflow-hidden"
        />
        <AvatarFallback className="overflow-hidden">
          <UserRoundIcon />
        </AvatarFallback>
      </Avatar>
      <div className={cn('grid flex-1 text-left text-sm leading-tight', className)}>
        <span className="truncate font-medium">{name}</span>
        <span className="truncate text-xs">{email}</span>
      </div>
    </>
  );
}

interface SidebarUserProps {
  name: string;
  email: string;
  avatar: string;
}

export function SidebarUser({ name, email, avatar }: SidebarUserProps) {
  const { isLoaded, userId } = useAuth();
  const { isMobile } = useSidebar();
  const { theme, setTheme } = useTheme();
  const { signOut, openUserProfile } = useClerk();

  const admin = useQuery(api.admins.get, isLoaded ? {} : 'skip');
  const updateAdmin = useMutation(api.admins.update);

  // Name the Person in Sentry by ID Only
  useEffect(() => {
    setUser(userId ? { id: userId } : null);
  }, [userId]);

  // Indicate Presence
  useEffect(() => {
    if (!isLoaded) return;
    updateAdmin({});
    const interval = setInterval(() => updateAdmin({}), 50000);
    return () => clearInterval(interval);
  }, [isLoaded, updateAdmin]);

  const displayName = admin ? `${admin.name} ${admin.surname}` : name;
  const displayEmail = admin?.email ?? email;
  const displayAvatar = admin?.avatar ?? avatar;

  function handleSignOut() {
    signOut()
      .then(() => toast.success('Signed out successfully.'))
      .catch(showError);
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="ring-0! data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <UserData
                name={displayName}
                email={displayEmail}
                avatar={displayAvatar}
                className="select-none"
              />
              <ChevronsUpDown className="ml-auto size-4.5" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={4}
            side={isMobile ? 'bottom' : 'right'}
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <UserData
                  name={displayName}
                  email={displayEmail}
                  avatar={displayAvatar}
                />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() =>
                  openUserProfile({
                    appearance: {
                      theme: theme === 'dark' ? dark : undefined
                    }
                  })
                }
              >
                <CircleUserIcon />
                Account
              </DropdownMenuItem>
              <Link href="/motakaro/notifications">
                <DropdownMenuItem className="cursor-pointer">
                  <BellIcon />
                  Notifications
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem
                className="cursor-pointer md:hidden"
                onClick={() => setTheme(theme == 'light' ? 'dark' : 'light')}
              >
                <SunIcon className="hidden dark:block" />
                <MoonIcon className="dark:hidden" />
                <span className="hidden dark:block">Light Mode</span>
                <span className="dark:hidden">Dark Mode</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={handleSignOut}
            >
              <LogOutIcon />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
