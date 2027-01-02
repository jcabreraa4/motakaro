import type { EveMessage, EveMessagePart, UseEveAgentReturn } from 'eve/react';

import { AgentsActions } from '@workspace/agents/components/agents-actions';
import { AgentsAttachment } from '@workspace/agents/components/agents-attachment';
import { AgentsAvatar } from '@workspace/agents/components/agents-avatar';
import { AgentsFile } from '@workspace/agents/components/agents-file';
import { AgentsLine } from '@workspace/agents/components/agents-line';
import { AgentsMedia } from '@workspace/agents/components/agents-media';
import { AgentsPreview } from '@workspace/agents/components/agents-preview';
import { AgentsReasoning } from '@workspace/agents/components/agents-reasoning';
import { AgentsRecords } from '@workspace/agents/components/agents-records';
import { AgentsRequest } from '@workspace/agents/components/agents-request';
import { AgentsSources } from '@workspace/agents/components/agents-sources';
import { AgentsSteps } from '@workspace/agents/components/agents-steps';
import { AgentsSubagent } from '@workspace/agents/components/agents-subagent';
import { AgentsText } from '@workspace/agents/components/agents-text';
import { AgentsTool } from '@workspace/agents/components/agents-tool';
import { useAgentsStore } from '@workspace/agents/store/agents-store';
import { type AgentsRecords as Records, hasPreview } from '@workspace/agents/utils/agents-records';
import { groupParts, isActive, isAnalytics, isMedia, openRequest } from '@workspace/agents/utils/group-parts';
import type { Author } from '@workspace/agents/utils/message-author';
import { messageFiles } from '@workspace/agents/utils/message-files';
import { Bubble, BubbleContent } from '@workspace/ui/components/bubble';
import { Message, MessageContent, MessageFooter, MessageHeader } from '@workspace/ui/components/message';

interface AgentsPartProps {
  agent: UseEveAgentReturn;
  part: EveMessagePart;
  isStreaming: boolean;
  records: Records;
  onSave?: (id: string) => Promise<boolean>;
}

function AgentsPart({ agent, part, isStreaming, records, onSave }: AgentsPartProps) {
  const request = openRequest(part);
  if (request) {
    return (
      <AgentsRequest
        agent={agent}
        interaction={request}
        preview={
          part.type === 'tool' &&
          hasPreview(part, records) && (
            <AgentsPreview
              part={part}
              records={records}
            />
          )
        }
      />
    );
  }

  switch (part.type) {
    case 'text':
      return (
        <AgentsText
          text={part.text}
          isStreaming={isStreaming}
        />
      );
    case 'reasoning':
      return (
        <AgentsReasoning
          text={part.text}
          isRunning={isStreaming && part.state === 'streaming'}
        />
      );
    case 'tool':
      if (isMedia(part)) {
        return (
          <AgentsMedia
            part={part}
            onSave={onSave}
          />
        );
      }
      if (isAnalytics(part)) {
        const { months, organizationId } = part.input as { months: string; organizationId?: string | null };
        return (
          <records.Analytics
            months={Number(months)}
            organizationId={organizationId}
          />
        );
      }
      return part.kind === 'agent' ? (
        <AgentsSubagent
          agent={agent}
          part={part}
          isStreaming={isStreaming}
          records={records}
          onSave={onSave}
        />
      ) : (
        <AgentsTool
          part={part}
          isStreaming={isStreaming}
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

function UserMessage({ agent, message, author }: Pick<AgentsMessageProps, 'agent' | 'message' | 'author'>) {
  const sent = useAgentsStore((state) => state.sent);
  const { optimistic } = message.metadata ?? {};
  const texts = optimistic ? [sent.text] : message.parts.flatMap((part) => (part.type === 'text' ? [part.text] : []));

  return (
    <Message
      align="end"
      className="px-3 md:px-4"
    >
      <MessageContent>
        {author && (
          <MessageHeader className="gap-2 px-0">
            <span className="truncate">{author.name}</span>
            <AgentsAvatar author={author} />
          </MessageHeader>
        )}
        {texts.map(
          (text, index) =>
            text.trim() && (
              <Bubble
                key={index}
                align="end"
                variant="muted"
              >
                <BubbleContent className="whitespace-pre-wrap">{text}</BubbleContent>
              </Bubble>
            )
        )}
        {messageFiles(agent, message, sent).map((file, index) => (
          <AgentsAttachment
            key={index}
            {...file}
          />
        ))}
        {message.metadata?.status === 'failed' && <MessageFooter className="px-0 text-destructive">Not sent</MessageFooter>}
      </MessageContent>
    </Message>
  );
}

function AgentMessage({ agent, message, author, records, onSave, onSpeak, onBranch }: AgentsMessageProps) {
  const isStreaming = message.metadata?.status === 'streaming';
  const text = message.parts
    .flatMap((part) => (part.type === 'text' ? part.text : []))
    .join('\n\n')
    .trim();

  return (
    <Message className="px-3 md:px-4">
      <MessageContent className="gap-4">
        {author && message.parts.length > 0 && <MessageHeader className="px-0">In response to {author.name}</MessageHeader>}
        {groupParts(message.parts).map((group, index, groups) => {
          const parts = group.parts.map((part, partIndex) => (
            <AgentsPart
              key={partIndex}
              agent={agent}
              part={part}
              isStreaming={isStreaming}
              records={records}
              onSave={onSave}
            />
          ));
          if (group.hasSteps) {
            return (
              <AgentsSteps
                key={index}
                isRunning={isStreaming && index === groups.length - 1}
                current={group.parts.map(isActive).lastIndexOf(true)}
              >
                {parts}
              </AgentsSteps>
            );
          }
          return group.refs.length > 0 ? (
            <AgentsRecords
              key={index}
              records={records}
              refs={group.refs}
            />
          ) : (
            <div key={index}>{parts}</div>
          );
        })}
        {!isStreaming && (
          <AgentsSources
            agent={agent}
            parts={message.parts}
          />
        )}
        {!isStreaming && text && (
          <AgentsActions
            text={text}
            onSpeak={onSpeak}
            onBranch={onBranch}
          />
        )}
      </MessageContent>
    </Message>
  );
}

interface AgentsMessageProps {
  agent: UseEveAgentReturn;
  message: EveMessage;
  author?: Author;
  records: Records;
  onSave?: (id: string) => Promise<boolean>;
  onSpeak: (text: string) => Promise<Blob>;
  onBranch?: () => void;
}

export function AgentsMessage(props: AgentsMessageProps) {
  if (props.message.role === 'user') {
    return (
      <UserMessage
        agent={props.agent}
        message={props.message}
        author={props.author}
      />
    );
  }

  return <AgentMessage {...props} />;
}
