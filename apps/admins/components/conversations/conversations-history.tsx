import { AgentsText } from '@workspace/agents/components/agents-text';
import type { Message as ConversationMessage } from '@workspace/backend/schema';
import { Bubble, BubbleContent } from '@workspace/ui/components/bubble';
import { Message, MessageContent } from '@workspace/ui/components/message';

export function ConversationsHistory({ messages }: { messages: ConversationMessage[] }) {
  return messages.map((message) => (
    <Message
      key={message._id}
      align={message.role === 'user' ? 'end' : 'start'}
    >
      <MessageContent>
        {message.role === 'user' ? (
          <Bubble
            align="end"
            variant="muted"
          >
            <BubbleContent className="whitespace-pre-wrap">{message.text}</BubbleContent>
          </Bubble>
        ) : (
          <AgentsText
            text={message.text}
            isStreaming={false}
          />
        )}
      </MessageContent>
    </Message>
  ));
}
