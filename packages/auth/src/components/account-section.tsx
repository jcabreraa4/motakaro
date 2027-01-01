import { createPortal } from 'react-dom';

import type { LucideIcon } from 'lucide-react';

import { type AccountSectionName, useAccountStore } from '@workspace/auth/store/account-store';

interface AccountSectionProps {
  name: AccountSectionName;
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}

// Drawn Inside Clerk, with Its Style
export function AccountSection({ name, title, icon: Icon, children }: AccountSectionProps) {
  const { icon, page } = useAccountStore((state) => state.places[name]) ?? {};

  return (
    <>
      {icon && createPortal(<Icon className="size-4" />, icon)}
      {page &&
        createPortal(
          <section className="text-[13px]/[18px]">
            <h1 className="mb-4 text-[17px]/6 font-semibold">{title}</h1>
            {children}
          </section>,
          page
        )}
    </>
  );
}

export function AccountRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-t py-4 md:flex-row md:gap-6">
      <span className="w-44 shrink-0 font-medium md:mt-2">{label}</span>
      {children}
    </div>
  );
}
