import type { EveMessage } from 'eve/react';

export interface Branch {
  sessionId: string;
  messageId: string;
  name: string;
  messages: EveMessage[];
}

// Ids Repeat Between Threads
export function messageKey({ id, metadata }: EveMessage) {
  return metadata?.historyId ? `copy:${metadata.historyId}` : id;
}

// Shown Until Eve Sends Its Own Copy, Which Has No Reasoning
function copyMessage({ id, role, parts }: EveMessage): EveMessage {
  return { id: `copy:${id}`, role, parts: parts.filter((part) => part.type !== 'reasoning'), metadata: { status: 'complete', imported: true, historyId: id } };
}

export function createBranch(thread: { sessionId: string; name: string }, messages: readonly EveMessage[], messageId: string): Branch {
  const last = messages.findIndex((message) => message.id === messageId);

  return {
    sessionId: thread.sessionId,
    messageId,
    name: `Branch of ${thread.name.replace(/^Branch of /, '') || 'Untitled Thread'}`,
    messages: messages.slice(0, last + 1).map(copyMessage)
  };
}
