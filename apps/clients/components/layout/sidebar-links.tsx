'use client';

import type { Route } from 'next';

import { FastLink } from '@fast-link/next';
import { Building2Icon, ChartColumnBigIcon, FileTextIcon, HeadsetIcon, ImageIcon, LayoutDashboardIcon, ListTodoIcon, type LucideIcon, UsersIcon } from 'lucide-react';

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

const sections: Section[] = [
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
    title: 'Database',
    items: [
      {
        title: 'People',
        url: '/people',
        icon: UsersIcon
      },
      {
        title: 'Companies',
        url: '/companies',
        icon: Building2Icon
      }
    ]
  }
];

export function SidebarLinks() {
  const { section: activeSection } = useLocation();

  return (
    <>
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
                    <FastLink href={item.url as Route}>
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
