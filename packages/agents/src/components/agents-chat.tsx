import type { ReactNode } from 'react';

import type { EveMessage, UseEveAgentReturn } from 'eve/react';
import { GhostIcon } from 'lucide-react';

import { AgentsLine } from '@workspace/agents/components/agents-line';
import { AgentsMessage } from '@workspace/agents/components/agents-message';
import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import { type Member, hasSeveralAuthors, messageAuthor } from '@workspace/agents/utils/message-author';
import { compactedTurns } from '@workspace/agents/utils/message-compaction';
import { messageTime } from '@workspace/agents/utils/message-time';
import { messageKey } from '@workspace/agents/utils/thread-branch';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Marker, MarkerContent } from '@workspace/ui/components/marker';
import { Message, MessageContent } from '@workspace/ui/components/message';
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@workspace/ui/components/message-scroller';
import { Trace } from '@workspace/ui/components/trace';

function AgentsMarker({ children }: { children: ReactNode }) {
  return (
    <Marker
      variant="separator"
      className="px-3 pt-8 text-xs md:px-4"
    >
      <MarkerContent>{children}</MarkerContent>
    </Marker>
  );
}

interface AgentsChatProps {
  agent: UseEveAgentReturn;
  messages: readonly EveMessage[];
  userId?: string | null;
  ownerId?: string;
  members?: Member[] | null;
  records: AgentsRecords;
  onSave?: (id: string) => Promise<boolean>;
  onSpeak: (text: string) => Promise<Blob>;
  onBranch?: (messageId: string) => void;
}

export function AgentsChat({ agent, messages, userId, ownerId, members, records, onSave, onSpeak, onBranch }: AgentsChatProps) {
  const isBusy = agent.status === 'busy';
  const last = messages.at(-1);
  const hasSeveral = hasSeveralAuthors(agent, ownerId);
  const compacted = compactedTurns(agent);

  const isThinking = isBusy && (last?.role === 'user' || last?.parts.length === 0);
  const hasFailed = !isBusy && !!agent.error && last?.metadata?.status !== 'failed';

  if (!last && agent.status === 'resuming') return <GenericLoader />;

  if (!last && !hasFailed) {
    return (
      <EmptySection
        icon={GhostIcon}
        title="How can I help you?"
        description="Write a message to start a new thread."
      />
    );
  }

  return (
    <MessageScrollerProvider autoScroll>
      <MessageScroller className="flex-1">
        <MessageScrollerViewport>
          <MessageScrollerContent
            aria-busy={isBusy}
            className="pt-3"
          >
            {messages.map((message, index) => {
              const next = messages[index + 1];

              return (
                <MessageScrollerItem
                  key={messageKey(message)}
                  messageId={message.id}
                  scrollAnchor={message.role === 'user'}
                >
                  <AgentsMessage
                    agent={agent}
                    message={message}
                    author={message.role === 'user' || hasSeveral ? messageAuthor(agent, message, { userId, ownerId }, members) : undefined}
                    records={records}
                    onSave={onSave}
                    onSpeak={onSpeak}
                    onBranch={onBranch && (() => onBranch(message.id))}
                  />
                  {message.role === 'user' && compacted.has(message.metadata?.turnId ?? '') && <AgentsMarker>Conversation compacted</AgentsMarker>}
                  {message.role === 'assistant' && next?.role === 'user' && !next.metadata?.imported && <AgentsMarker>{messageTime(agent, next)}</AgentsMarker>}
                </MessageScrollerItem>
              );
            })}
            {(isThinking || hasFailed) && (
              <MessageScrollerItem messageId="status">
                <Message className="px-3 md:px-4">
                  <MessageContent>
                    <Trace>
                      <AgentsLine
                        title={isThinking ? 'Thinking' : 'Something went wrong.'}
                        status={isThinking ? 'running' : 'error'}
                      />
                    </Trace>
                  </MessageContent>
                </Message>
              </MessageScrollerItem>
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
