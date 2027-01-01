import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { type LucideIcon, SearchIcon } from 'lucide-react';

import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@workspace/ui/components/command';
import { Kbd } from '@workspace/ui/components/kbd';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@workspace/ui/components/sidebar';

export interface SearchPage {
  title: string;
  path: string;
  icon: LucideIcon;
}

interface SearchDialogProps {
  pages: SearchPage[];
  children: (search: string, onOpen: (path: string) => void) => React.ReactNode; // Results of Each Section
}

const isMac = () => navigator.userAgent.includes('Mac');

// Opened with Its Button or Keys
export function SearchDialog({ pages, children }: SearchDialogProps) {
  const { push } = useRouter();
  const { setOpenMobile } = useSidebar();

  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');

  const hasCommand = useSyncExternalStore(
    () => () => {},
    isMac,
    () => false
  );
  const matches = pages.filter(({ title }) => title.toLowerCase().includes(text.trim().toLowerCase()));

  // Wait for the Last Letter
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), 200);
    return () => clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      setOpen((open) => !open);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  function handleOpen(path: string) {
    setOpen(false);
    setText('');
    setOpenMobile(false);
    push(path as Route);
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          variant="outline"
          onClick={() => setOpen(true)}
        >
          <SearchIcon />
          <span className="text-muted-foreground select-none">Search</span>
          <Kbd className="ml-auto">{hasCommand ? '⌘ K' : 'Ctrl K'}</Kbd>
        </SidebarMenuButton>
        <CommandDialog
          open={open}
          onOpenChange={setOpen}
          title="Search"
          description="Search a record or a section."
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search..."
              value={text}
              onValueChange={setText}
            />
            <CommandList className="max-h-96">
              {/* After the Results Arrive */}
              <CommandEmpty className="animate-in delay-500 fill-mode-both fade-in">There are no results.</CommandEmpty>
              {matches.length > 0 && (
                <CommandGroup heading="Sections">
                  {matches.map(({ title, path, icon: Icon }) => (
                    <CommandItem
                      key={path}
                      value={path}
                      onSelect={() => handleOpen(path)}
                    >
                      <Icon />
                      {title}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {text.trim().length > 1 && search.length > 1 && children(search, handleOpen)}
            </CommandList>
          </Command>
        </CommandDialog>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
