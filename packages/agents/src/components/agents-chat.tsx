import type { UseEveAgentReturn } from 'eve/react';
import { GhostIcon } from 'lucide-react';

import { AgentsLine } from '@workspace/agents/components/agents-line';
import { AgentsMessage } from '@workspace/agents/components/agents-message';
import { type Member, messageAuthor } from '@workspace/agents/utils/message-author';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Message, MessageContent } from '@workspace/ui/components/message';
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@workspace/ui/components/message-scroller';
import { Trace } from '@workspace/ui/components/trace';

interface AgentsChatProps {
  agent: UseEveAgentReturn;
  userId?: string | null;
  members?: Member[] | null;
}

export function AgentsChat({ agent, userId, members }: AgentsChatProps) {
  const busy = agent.status === 'busy';
  const last = agent.messages.at(-1);

  const thinking = busy && (last?.role === 'user' || last?.parts.length === 0);
  const failed = !busy && !!agent.error && last?.metadata?.status !== 'failed';

  if (!last && agent.status === 'resuming') return <GenericLoader />;

  if (!last && !failed) {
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
          <MessageScrollerContent aria-busy={busy}>
            {agent.messages.map((message) => (
              <MessageScrollerItem
                key={message.id}
                messageId={message.id}
                scrollAnchor={message.role === 'user'}
              >
                <AgentsMessage
                  agent={agent}
                  message={message}
                  author={messageAuthor(agent, message, userId, members)}
                />
              </MessageScrollerItem>
            ))}
            {(thinking || failed) && (
              <MessageScrollerItem messageId="status">
                <Message className="px-5">
                  <MessageContent>
                    <Trace>
                      <AgentsLine
                        title={thinking ? 'Thinking' : 'An internal error has occurred.'}
                        status={thinking ? 'running' : 'error'}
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
