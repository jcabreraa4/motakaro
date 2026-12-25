import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AgentsStore {
  open: boolean;
  setOpen: (open: boolean) => void;
  input: string;
  setInput: (input: string) => void;
  files: File[];
  setFiles: (files: File[]) => void;
}

export const useAgentsStore = create<AgentsStore>()(
  persist(
    (set) => ({
      open: false,
      setOpen: (open: boolean) => set({ open }),
      input: '',
      setInput: (input: string) => set({ input }),
      files: [],
      setFiles: (files: File[]) => set({ files })
    }),
    {
      name: 'agents',
      partialize: (state) => ({ open: state.open }) // Only Keep the Sidebar Open
    }
  )
);
