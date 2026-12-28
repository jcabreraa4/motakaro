'use client';

import type { Route } from 'next';

import { FastLink } from '@fast-link/next';
import { BotIcon, Building2Icon, BuildingIcon, CalendarDaysIcon, ChartColumnBigIcon, ContactRoundIcon, FileTextIcon, HeadsetIcon, ImageIcon, LayoutDashboardIcon, ListTodoIcon, type LucideIcon, NewspaperIcon, SendIcon, Share2Icon, Undo2Icon, UsersIcon, WalletIcon } from 'lucide-react';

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
    title: 'Dashboards',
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
      }
    ]
  },
  {
    title: 'Workspace',
    items: [
      {
        title: 'Todolist',
        url: '/todolist',
        icon: ListTodoIcon
      },
      {
        title: 'Meetings',
        url: '/meetings',
        icon: HeadsetIcon
      },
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
    title: 'Publishing',
    items: [
      {
        title: 'Posts',
        url: '/posts',
        icon: SendIcon
      },
      {
        title: 'Calendar',
        url: '/calendar',
        icon: CalendarDaysIcon
      },
      {
        title: 'Accounts',
        url: '/accounts',
        icon: Share2Icon
      }
    ]
  },
  {
    title: 'Database',
    items: [
      {
        title: 'People',
        url: '/people',
        icon: ContactRoundIcon
      },
      {
        title: 'Companies',
        url: '/companies',
        icon: BuildingIcon
      }
    ]
  },
  {
    title: 'Management',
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
        icon: NewspaperIcon
      }
    ]
  }
];

// Organization Sections
const organizationSections: Section[] = [
  {
    title: 'Dashboards',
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
      }
    ]
  },
  {
    title: 'Workspace',
    items: [
      {
        title: 'Todolist',
        url: '/todolist',
        icon: ListTodoIcon
      },
      {
        title: 'Meetings',
        url: '/meetings',
        icon: HeadsetIcon
      },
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
    title: 'Publishing',
    items: [
      {
        title: 'Posts',
        url: '/posts',
        icon: SendIcon
      },
      {
        title: 'Calendar',
        url: '/calendar',
        icon: CalendarDaysIcon
      },
      {
        title: 'Accounts',
        url: '/accounts',
        icon: Share2Icon
      }
    ]
  },
  {
    title: 'Database',
    items: [
      {
        title: 'People',
        url: '/people',
        icon: ContactRoundIcon
      },
      {
        title: 'Companies',
        url: '/companies',
        icon: BuildingIcon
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
