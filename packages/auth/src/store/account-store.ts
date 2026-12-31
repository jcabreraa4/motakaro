import { create } from 'zustand';

interface AccountStore {
  icon: HTMLElement | null;
  page: HTMLElement | null;
  setIcon: (icon: HTMLElement | null) => void;
  setPage: (page: HTMLElement | null) => void;
}

// Places Given by Clerk
export const useAccountStore = create<AccountStore>((set) => ({
  icon: null,
  page: null,
  setIcon: (icon) => set({ icon }),
  setPage: (page) => set({ page })
}));
