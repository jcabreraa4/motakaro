import { useEffect, useState } from 'react';

import type { UseEveAgentReturn } from 'eve/react';
import { Undo2Icon, UsersIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';

import { AgentsButton } from '@workspace/agents/components/agents-button';
import { AgentsChat } from '@workspace/agents/components/agents-chat';
import { AgentsInput } from '@workspace/agents/components/agents-input';
import type { Permission } from '@workspace/agents/components/agents-permission';
import { AgentsThreads, type Thread } from '@workspace/agents/components/agents-threads';
import { useAgents } from '@workspace/agents/hooks/use-agents';
import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import type { Member } from '@workspace/agents/utils/message-author';
import { type Branch, createBranch } from '@workspace/agents/utils/thread-branch';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Sheet, SheetContent } from '@workspace/ui/components/sheet';
import { SidebarInset } from '@workspace/ui/components/sidebar';
import { cn } from '@workspace/ui/lib/utils';

interface AgentsProps {
  agent: UseEveAgentReturn;
  threads?: Thread[];
  userId?: string | null;
  members?: Member[] | null;
  records: AgentsRecords;
  permission?: Permission;
  onPermission: (permission: Permission) => Promise<unknown>;
  onSend: (thread: Pick<Thread, 'sessionId' | 'name'> & { source?: string }) => Promise<unknown>;
  onUpdate: (thread: { sessionId: string; name?: string; starred?: boolean; shared?: boolean }) => Promise<unknown>;
  onRemove: (thread: { sessionId: string }) => Promise<unknown>;
  onTranscribe: (audio: Blob) => Promise<string>;
  onSpeak: (text: string) => Promise<Blob>;
  onSave?: (id: string) => Promise<boolean>; // Images to Multimedia
}

function AgentsHeader() {
  const { setOpen } = useAgents();

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b bg-sidebar px-3 md:h-16 md:bg-transparent md:px-4">
      <p className="text-sm font-medium select-none">Ghost Agents</p>
      <AgentsButton
        label="Close"
        onClick={() => setOpen(false)}
      >
        <XIcon className="size-5" />
      </AgentsButton>
    </header>
  );
}

function AgentsSection({ agent, threads, userId, members, records, permission, onPermission, onSend, onUpdate, onRemove, onTranscribe, onSpeak, onSave }: AgentsProps) {
  const [listed, setListed] = useState(false);
  const [knownId, setKnownId] = useState<string>();
  const [branched, setBranched] = useState<Branch>();

  const sessionId = agent.session?.sessionId;
  const active = threads?.find((thread) => thread.sessionId === sessionId);

  // Branches Are Created With Their First Message
  const branch = agent.messages.some((message) => message.metadata?.imported) ? undefined : branched;
  if (branched && !branch) setBranched(undefined);
  const messages = branch ? [...branch.messages, ...agent.messages] : agent.messages;

  // Leave Threads Their Owner Deletes or Stops Sharing
  if (active && knownId !== sessionId) setKnownId(sessionId);
  const closed = !!threads && !!knownId && knownId === sessionId && !active;

  useEffect(() => {
    if (!closed) return;
    agent.newSession();
    toast.info('Thread not available.');
  }, [agent, closed]);

  function handleOpen(thread: Thread) {
    setListed(false);
    if (thread.sessionId === sessionId) return;
    setBranched(undefined);
    agent.replaceSession({ session: { sessionId: thread.sessionId, streamIndex: 0 }, events: [] }, { resume: true }).catch(showError);
  }

  function handleCreate() {
    setListed(false);
    setBranched(undefined);
    agent.newSession();
  }

  function handleBranch(thread: Thread, messageId: string) {
    agent.newSession();
    setBranched(createBranch(thread, messages, messageId));
    toast.success('Thread branched successfully.');
  }

  function handleShare({ sessionId, shared }: Thread) {
    onUpdate({ sessionId, shared: !shared })
      .then(() => toast.success(shared ? 'Thread unshared successfully.' : 'Thread shared successfully.'))
      .catch(showError);
  }

  function handleRename({ sessionId }: Thread, name: string) {
    return onUpdate({ sessionId, name });
  }

  function handleStar({ sessionId, starred }: Thread) {
    onUpdate({ sessionId, starred: !starred })
      .then(() => toast.success(starred ? 'Thread unstarred successfully.' : 'Thread starred successfully.'))
      .catch(showError);
  }

  function handleRemove(thread: Thread) {
    if (thread.sessionId === sessionId) agent.newSession();
    return onRemove({ sessionId: thread.sessionId });
  }

  return (
    <section className="flex flex-1 flex-col gap-3 overflow-hidden py-3 md:py-4">
      {listed ? (
        <AgentsThreads
          threads={threads}
          members={members}
          onOpen={handleOpen}
          onCreate={handleCreate}
          onRename={handleRename}
          onStar={handleStar}
          onShare={handleShare}
          onRemove={handleRemove}
        />
      ) : (
        <>
          <div className="px-3 md:px-4">
            <TextTooltip
              text="Back to Threads"
              side="bottom"
            >
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setListed(true)}
              >
                <Undo2Icon />
                <span className="truncate">{active ? active.name || 'Untitled Thread' : (branch?.name ?? 'New Thread')}</span>
                {active?.shared && (
                  <UsersIcon
                    data-icon="inline-end"
                    aria-label="Shared"
                    className="ml-auto text-muted-foreground"
                  />
                )}
              </Button>
            </TextTooltip>
          </div>
          <AgentsChat
            agent={agent}
            messages={messages}
            userId={userId}
            members={members}
            records={records}
            onSave={onSave}
            onSpeak={onSpeak}
            onBranch={active && ((messageId) => handleBranch(active, messageId))}
          />
          <div className="px-3 md:px-4">
            <AgentsInput
              agent={agent}
              branch={branch}
              permission={permission}
              onPermission={onPermission}
              onSend={onSend}
              onTranscribe={onTranscribe}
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
        <div className="flex min-h-0 flex-1 bg-sidebar md:p-2">
          <div className="flex min-w-0 flex-1 flex-col rounded-xl bg-background shadow-sm">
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
