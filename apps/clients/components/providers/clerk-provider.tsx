import { ClerkProvider as ClerkNextjsProvider } from '@clerk/nextjs';

import { clerkAppearance } from '@workspace/auth/utils/clerk-appearance';

export function ClerkProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClerkNextjsProvider
      appearance={clerkAppearance}
      taskUrls={{
        'choose-organization': '/org-selection'
      }}
    >
      {children}
    </ClerkNextjsProvider>
  );
}
