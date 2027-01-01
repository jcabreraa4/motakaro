import { useClerk } from '@clerk/nextjs';

import { type AccountSectionName, useAccountStore } from '@workspace/auth/store/account-store';
import { useSidebar } from '@workspace/ui/components/sidebar';

// Dialogs of Clerk, with Our Sections
export function useAccount() {
  const { openUserProfile, openOrganizationProfile } = useClerk();
  const { setOpenMobile } = useSidebar();

  const setPlace = useAccountStore((state) => state.setPlace);

  // Drawn by Account Section
  function openAccount(sections: AccountSectionName[]) {
    setOpenMobile(false); // Blocks the Dialog
    openUserProfile({
      customPages: sections.map((name) => ({
        label: name,
        url: name.toLowerCase(),
        mountIcon: (icon) => setPlace(name, { icon }),
        unmountIcon: () => setPlace(name, { icon: undefined }),
        mount: (page) => setPlace(name, { page }),
        unmount: () => setPlace(name, { page: undefined })
      }))
    });
  }

  function openOrganization() {
    setOpenMobile(false); // Blocks the Dialog
    openOrganizationProfile();
  }

  return { openAccount, openOrganization };
}
