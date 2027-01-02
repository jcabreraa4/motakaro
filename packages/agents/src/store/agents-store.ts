import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SentMessage {
  text: string;
  files: { name: string; type: string; url: string }[];
}

interface AgentsStore {
  open: boolean;
  setOpen: (open: boolean) => void;
  input: string;
  setInput: (input: string) => void;
  files: File[];
  setFiles: (files: File[]) => void;
  sent: SentMessage; // Shown Until It Is Saved
  setSent: (text: string, files: File[]) => void;
}

export const useAgentsStore = create<AgentsStore>()(
  persist(
    (set, get) => ({
      open: false,
      setOpen: (open: boolean) => set({ open }),
      input: '',
      setInput: (input: string) => set({ input }),
      files: [],
      setFiles: (files: File[]) => set({ files }),
      sent: { text: '', files: [] },
      setSent: (text: string, files: File[]) => {
        for (const { url } of get().sent.files) URL.revokeObjectURL(url); // Free Its Memory
        set({ sent: { text, files: files.map((file) => ({ name: file.name, type: file.type, url: URL.createObjectURL(file) })) } });
      }
    }),
    {
      name: 'agents',
      partialize: (state) => ({ open: state.open }) // Only the Sidebar
    }
  )
);
