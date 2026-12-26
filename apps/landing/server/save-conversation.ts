import type { UIMessage } from 'ai';

import { api } from '@workspace/backend/_generated/api';

import { runConvex } from '@/server/run-convex';

interface SaveConversationProps {
  id: string;
  messages: Omit<UIMessage, 'id'>[];
  answer: string;
}

// Files Are Never Stored, Only the Text
export async function saveConversation({ id, messages, answer }: SaveConversationProps) {
  // Obtain Question
  const parts = messages.at(-1)?.parts ?? [];
  const text = parts.map((part) => (part.type === 'text' ? part.text : '')).join('');

  // Save Messages
  const { convex } = await runConvex();
  await convex.mutation(api.conversations.append, { chatId: id, question: text.trim() || '[Attachment]', answer });
}
