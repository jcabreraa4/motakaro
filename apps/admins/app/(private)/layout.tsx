import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { after } from 'next/server';

import { auth } from '@clerk/nextjs/server';

import { SidebarInset, SidebarProvider } from '@workspace/ui/components/sidebar';

import { AgentsInset } from '@/components/layout/agents-inset';
import { AppOnboard } from '@/components/layout/app-onboard';
import { InsetHeader } from '@/components/layout/inset-header';
import { SidebarMain } from '@/components/layout/sidebar-main';
import { CrmProvider } from '@/components/providers/crm-provider';
import { saveLocation } from '@/server/save-location';

export default async function Layout({ children }: { children: React.ReactNode }) {
  // Clerk Sends Bots to an Unknown Path, Which [slug] Would Match
  const { userId } = await auth();
  if (!userId) notFound();

  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get('sidebar_state')?.value !== 'false';

  // Without Delaying the Page
  after(saveLocation());

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      className="h-svh overflow-hidden"
    >
      <CrmProvider>
        <SidebarMain />
        <SidebarInset className="overflow-hidden">
          <InsetHeader />
          <div className="h-full overflow-hidden">{children}</div>
        </SidebarInset>
        <AgentsInset />
        <AppOnboard />
      </CrmProvider>
    </SidebarProvider>
  );
}
