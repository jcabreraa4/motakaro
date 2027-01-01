import { create } from 'zustand';

export type AccountSectionName = 'Contact' | 'Connections';

interface AccountPlace {
  icon?: HTMLElement;
  page?: HTMLElement;
}

interface AccountStore {
  places: Partial<Record<AccountSectionName, AccountPlace>>;
  setPlace: (name: AccountSectionName, place: AccountPlace) => void;
}

// Places Given by Clerk
export const useAccountStore = create<AccountStore>((set) => ({
  places: {},
  setPlace: (name, place) => set(({ places }) => ({ places: { ...places, [name]: { ...places[name], ...place } } }))
}));
