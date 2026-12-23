'use client';

import type { Route } from 'next';

import { FastLink } from '@fast-link/next';
import { BotIcon, Building2Icon, ChartColumnBigIcon, FileTextIcon, HeadsetIcon, ImageIcon, LayoutDashboardIcon, ListVideoIcon, type LucideIcon, Undo2Icon, UsersIcon, WalletIcon } from 'lucide-react';

import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar';
import { cn } from '@workspace/ui/lib/utils';

import { useLocation } from '@/hooks/use-location';

type Section = {
  title: string;
  items: {
    title: string;
    url: string;
    icon: LucideIcon;
  }[];
};

// Motakaro Sections
const internalSections: Section[] = [
  {
    title: 'Agency',
    items: [
      {
        title: 'Overview',
        url: '/overview',
        icon: LayoutDashboardIcon
      },
      {
        title: 'Analytics',
        url: '/analytics',
        icon: ChartColumnBigIcon
      },
      {
        title: 'Meetings',
        url: '/meetings',
        icon: HeadsetIcon
      }
    ]
  },
  {
    title: 'Landing',
    items: [
      {
        title: 'Chatbot',
        url: '/chatbot',
        icon: BotIcon
      },
      {
        title: 'Resources',
        url: '/resources',
        icon: ListVideoIcon
      }
    ]
  },
  {
    title: 'Internal',
    items: [
      {
        title: 'Multimedia',
        url: '/multimedia',
        icon: ImageIcon
      },
      {
        title: 'Documents',
        url: '/documents',
        icon: FileTextIcon
      }
    ]
  },
  {
    title: 'Database',
    items: [
      {
        title: 'Clients',
        url: '/clients',
        icon: UsersIcon
      },
      {
        title: 'Organizations',
        url: '/organizations',
        icon: Building2Icon
      },
      {
        title: 'Invoices',
        url: '/invoices',
        icon: WalletIcon
      }
    ]
  }
];

// Organization Sections
const organizationSections: Section[] = [
  {
    title: 'Internal',
    items: [
      {
        title: 'Overview',
        url: '/overview',
        icon: LayoutDashboardIcon
      },
      {
        title: 'Meetings',
        url: '/meetings',
        icon: HeadsetIcon
      }
    ]
  },
  {
    title: 'Storage',
    items: [
      {
        title: 'Multimedia',
        url: '/multimedia',
        icon: ImageIcon
      },
      {
        title: 'Documents',
        url: '/documents',
        icon: FileTextIcon
      }
    ]
  },
  {
    title: 'Database',
    items: [
      {
        title: 'Analytics',
        url: '/analytics',
        icon: ChartColumnBigIcon
      },
      {
        title: 'Contacts',
        url: '/contacts',
        icon: UsersIcon
      },
      {
        title: 'Companies',
        url: '/companies',
        icon: Building2Icon
      },
      {
        title: 'Invoices',
        url: '/invoices',
        icon: WalletIcon
      }
    ]
  }
];

export function SidebarLinks() {
  const { base, isInternal, section: activeSection } = useLocation();

  const sections = isInternal ? internalSections : organizationSections;

  return (
    <>
      {!isInternal && (
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  className="bg-sidebar-accent text-sidebar-accent-foreground"
                >
                  <FastLink href={'/motakaro/overview' as Route}>
                    <Undo2Icon />
                    <span className="select-none">Back to Motakaro</span>
                  </FastLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      )}
      {sections.map((section, index) => (
        <SidebarGroup key={index}>
          <SidebarGroupLabel className="select-none">{section.title}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {section.items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className={cn(`/${activeSection}` === item.url && 'bg-primary! text-white! dark:text-black!')}
                  >
                    <FastLink href={`${base}${item.url}` as Route}>
                      <item.icon className="size-4" />
                      <span className="select-none">{item.title}</span>
                    </FastLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  );
}
