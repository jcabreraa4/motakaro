import { useClerk } from '@clerk/nextjs';

import { useAccountStore } from '@workspace/auth/store/account-store';
import { useSidebar } from '@workspace/ui/components/sidebar';

// Dialogs of Clerk
export function useAccount() {
  const { openUserProfile, openOrganizationProfile } = useClerk();
  const { setOpenMobile } = useSidebar();

  const setIcon = useAccountStore((state) => state.setIcon);
  const setPage = useAccountStore((state) => state.setPage);

  // Drawn by Account Contact
  function openAccount() {
    setOpenMobile(false); // Blocks the Dialog
    openUserProfile({
      customPages: [{ label: 'Contact', url: 'contact', mountIcon: setIcon, unmountIcon: () => setIcon(null), mount: setPage, unmount: () => setPage(null) }]
    });
  }

  function openOrganization() {
    setOpenMobile(false); // Blocks the Dialog
    openOrganizationProfile();
  }

  return { openAccount, openOrganization };
}
