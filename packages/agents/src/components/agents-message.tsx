import type { EveMessage, EveMessagePart, UseEveAgentReturn } from 'eve/react';

import { AgentsFile } from '@workspace/agents/components/agents-file';
import { AgentsLine } from '@workspace/agents/components/agents-line';
import { AgentsReasoning } from '@workspace/agents/components/agents-reasoning';
import { AgentsRequest } from '@workspace/agents/components/agents-request';
import { AgentsText } from '@workspace/agents/components/agents-text';
import { AgentsTool } from '@workspace/agents/components/agents-tool';
import { groupParts, openRequest } from '@workspace/agents/utils/group-parts';
import { Bubble, BubbleContent } from '@workspace/ui/components/bubble';
import { Message, MessageContent, MessageFooter, MessageHeader } from '@workspace/ui/components/message';
import { Trace } from '@workspace/ui/components/trace';

interface AgentsPartProps {
  agent: UseEveAgentReturn;
  part: EveMessagePart;
  streaming: boolean;
}

function AgentsPart({ agent, part, streaming }: AgentsPartProps) {
  const request = openRequest(part);
  if (request) {
    return (
      <AgentsRequest
        agent={agent}
        interaction={request}
      />
    );
  }

  switch (part.type) {
    case 'text':
      return (
        <AgentsText
          text={part.text}
          streaming={streaming}
        />
      );
    case 'reasoning':
      return (
        <AgentsReasoning
          text={part.text}
          running={streaming && part.state === 'streaming'}
        />
      );
    case 'tool':
      return (
        <AgentsTool
          part={part}
          streaming={streaming}
        />
      );
    case 'interaction':
      return (
        <AgentsLine
          title={part.request.title ?? part.request.prompt}
          description={part.outcome}
        />
      );
    case 'file':
      return (
        <AgentsFile
          name={part.filename}
          type={part.mediaType}
          url={part.url}
        />
      );
    default:
      return null;
  }
}

function UserMessage({ message, author }: Omit<AgentsMessageProps, 'agent'>) {
  return (
    <Message
      align="end"
      className="px-5"
    >
      <MessageContent>
        {author && <MessageHeader className="px-0">{author}</MessageHeader>}
        {message.parts.map((part, index) =>
          part.type === 'file' ? (
            <AgentsFile
              key={index}
              name={part.filename}
              type={part.mediaType}
              url={part.url}
            />
          ) : (
            part.type === 'text' && (
              <Bubble
                key={index}
                align="end"
                variant="muted"
              >
                <BubbleContent className="whitespace-pre-wrap">{part.text}</BubbleContent>
              </Bubble>
            )
          )
        )}
        {message.metadata?.status === 'failed' && <MessageFooter className="px-0 text-destructive">Not sent</MessageFooter>}
      </MessageContent>
    </Message>
  );
}

function AgentMessage({ agent, message }: Omit<AgentsMessageProps, 'author'>) {
  const streaming = message.metadata?.status === 'streaming';

  return (
    <Message className="px-5">
      <MessageContent className="gap-4">
        {groupParts(message.parts).map((group, index) => {
          const parts = group.parts.map((part, partIndex) => (
            <AgentsPart
              key={partIndex}
              agent={agent}
              part={part}
              streaming={streaming}
            />
          ));
          return group.steps ? <Trace key={index}>{parts}</Trace> : <div key={index}>{parts}</div>;
        })}
      </MessageContent>
    </Message>
  );
}

interface AgentsMessageProps {
  agent: UseEveAgentReturn;
  message: EveMessage;
  author?: string;
}

export function AgentsMessage({ agent, message, author }: AgentsMessageProps) {
  if (message.role === 'user') {
    return (
      <UserMessage
        message={message}
        author={author}
      />
    );
  }

  return (
    <AgentMessage
      agent={agent}
      message={message}
    />
  );
}
