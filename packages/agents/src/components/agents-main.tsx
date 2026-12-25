import { useState } from 'react';

import type { UseEveAgentReturn } from 'eve/react';
import { Undo2Icon, XIcon } from 'lucide-react';
import { toast } from 'sonner';

import { AgentsChat } from '@workspace/agents/components/agents-chat';
import { AgentsInput } from '@workspace/agents/components/agents-input';
import { AgentsThreads, type Thread } from '@workspace/agents/components/agents-threads';
import { useAgents } from '@workspace/agents/hooks/use-agents';
import { Button } from '@workspace/ui/components/button';
import { Sheet, SheetContent } from '@workspace/ui/components/sheet';
import { SidebarInset } from '@workspace/ui/components/sidebar';
import { cn } from '@workspace/ui/lib/utils';

interface AgentsProps {
  agent: UseEveAgentReturn;
  threads?: Thread[];
  onSend: (thread: Omit<Thread, 'updated'>) => Promise<unknown>;
}

function AgentsHeader() {
  const { setOpen } = useAgents();

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b bg-sidebar px-3 md:h-16 md:bg-transparent md:px-4">
      <p className="text-sm font-medium select-none">Ghost Agents</p>
      <Button
        size="icon-sm"
        variant="ghost"
        title="Close"
        aria-label="Close"
        onClick={() => setOpen(false)}
      >
        <XIcon className="size-5" />
      </Button>
    </header>
  );
}

function AgentsSection({ agent, threads, onSend }: AgentsProps) {
  const [listed, setListed] = useState(false);

  const sessionId = agent.session?.sessionId;
  const active = threads?.find((thread) => thread.sessionId === sessionId);

  function handleOpen(thread: Thread) {
    setListed(false);
    if (thread.sessionId === sessionId) return;
    agent.replaceSession({ session: { sessionId: thread.sessionId, streamIndex: 0 }, events: [] }, { resume: true }).catch(() => toast.error('An internal error has occurred.'));
  }

  function handleCreate() {
    setListed(false);
    agent.newSession();
  }

  return (
    <section className="flex flex-1 flex-col gap-3 overflow-hidden py-5">
      {listed ? (
        <AgentsThreads
          threads={threads}
          onOpen={handleOpen}
          onCreate={handleCreate}
        />
      ) : (
        <>
          <div className="px-5">
            <Button
              variant="outline"
              title="Back to Threads"
              className="w-full justify-start"
              onClick={() => setListed(true)}
            >
              <Undo2Icon />
              <span className="truncate">{active ? active.name || 'Untitled Thread' : 'New Thread'}</span>
            </Button>
          </div>
          <AgentsChat agent={agent} />
          <div className="px-5">
            <AgentsInput
              agent={agent}
              onSend={onSend}
            />
          </div>
        </>
      )}
    </section>
  );
}

function AgentsMobile(props: AgentsProps) {
  const { open, setOpen } = useAgents();

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetContent
        showCloseButton={false}
        className="w-full min-w-full"
      >
        <div className="flex flex-1 bg-sidebar md:p-2">
          <div className="flex flex-1 flex-col rounded-xl bg-background shadow-sm">
            <AgentsHeader />
            <AgentsSection {...props} />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function AgentsDesktop(props: AgentsProps) {
  const { open } = useAgents();

  return (
    <SidebarInset className={cn('w-full max-w-100 min-w-100 overflow-hidden print:hidden', open ? 'md:flex' : 'hidden')}>
      <AgentsHeader />
      <AgentsSection {...props} />
    </SidebarInset>
  );
}

export function AgentsMain(props: AgentsProps) {
  const { isMobile } = useAgents();

  return isMobile ? <AgentsMobile {...props} /> : <AgentsDesktop {...props} />;
}
