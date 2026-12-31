import { type ReactNode, useState } from 'react';

import { SaveIcon } from 'lucide-react';

import type { Thread } from '@workspace/agents/components/agents-threads';
import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';

interface AgentsRenameProps {
  thread: Thread;
  onRename: (name: string) => Promise<unknown>;
  children: ReactNode;
}

export function AgentsRename({ thread, onRename, children }: AgentsRenameProps) {
  const [name, setName] = useState(thread.name);

  return (
    <ActionDialog
      isFocused
      title="Rename Thread"
      description="Choose a name that is easy to find."
      icon={SaveIcon}
      success="Thread renamed successfully."
      onOpen={() => setName(thread.name)}
      onAction={() => onRename(name)}
      trigger={children}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="thread-name">Name</Label>
        <Input
          id="thread-name"
          maxLength={100}
          placeholder="Untitled Thread"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
    </ActionDialog>
  );
}
