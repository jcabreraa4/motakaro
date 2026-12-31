import type { ComponentProps } from 'react';

import type { ClerkProvider } from '@clerk/nextjs';
import { shadcn } from '@clerk/themes';

// Same Style as the App
export const clerkAppearance: ComponentProps<typeof ClerkProvider>['appearance'] = {
  theme: shadcn,
  cssLayerName: 'components', // Lets Tailwind Win
  elements: {
    modalBackdrop: 'bg-black/10 backdrop-blur-xs',
    cardBox: 'bg-sidebar',
    navbar: 'bg-sidebar bg-none',
    navbarButton: 'hover:bg-sidebar-accent data-[active=true]:bg-sidebar-accent',
    scrollBox: 'bg-background',
    badge: 'data-[color=primary]:bg-motakaro/10 data-[color=primary]:text-motakaro data-[color=primary]:shadow-none dark:data-[color=primary]:bg-motakaro/30 dark:data-[color=primary]:text-white'
  }
};
