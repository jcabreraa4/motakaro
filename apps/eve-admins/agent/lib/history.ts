import type { SessionHistoryMessage } from 'eve/channels';
import { type EveMessagePart, type SessionStreamEvent, conversationOf } from 'eve/client';
import { sessions } from 'eve/server';

// Attached Files Stay in Their Thread, Only the Name Is Copied
export const threadFile = 'thread:file';

function copyPart(part: EveMessagePart) {
  switch (part.type) {
    case 'text':
      return part.text.trim() ? { type: 'text', text: part.text } : [];
    case 'file':
      return { type: 'file', mediaType: part.mediaType, filename: part.filename, data: threadFile };
    case 'tool':
      return part.state === 'completed' && part.output !== undefined ? { type: 'tool', name: part.name, input: part.input, output: part.output } : [];
    default:
      return [];
  }
}

// Conversation of a Thread Until One of Its Messages
export async function copyHistory(sessionId: string, messageId: string) {
  // Obtain Messages
  const events: SessionStreamEvent[] = [];
  for await (const event of sessions.attach(sessionId).stream({ follow: false })) events.push(event);
  const { messages } = conversationOf(events);

  // Return Messages
  const last = messages.findIndex((message) => message.id === messageId);
  return messages
    .slice(0, last + 1)
    .map(({ id, role, parts }) => ({ id, role, parts: parts.flatMap(copyPart) }) as SessionHistoryMessage)
    .filter(({ parts }) => parts?.length);
}
