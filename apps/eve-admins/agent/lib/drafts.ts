import { defineState } from 'eve/context';
import type { ToolContext } from 'eve/tools';

// Last Replies of the Chat
const replies = defineState<{ turnId: string; text: string }[]>('motakaro.replies', () => []);

// Same Words without Format
const simplify = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export function saveReply({ session }: Pick<ToolContext, 'session'>, text: string) {
  replies.update((saved) => [...saved, { turnId: session.turn.id, text: simplify(text) }].slice(-10));
}

// Before Their Last Message
export function hasRead({ session }: Pick<ToolContext, 'session'>, texts: string[]) {
  const earlier = replies.get().filter(({ turnId }) => turnId !== session.turn.id);
  return texts.every((text) => earlier.some((reply) => reply.text.includes(simplify(text))));
}

export const unreadReason = 'The user has not read this exact text yet. Write it whole in the chat now, ask if they want to change something, and do it only after they say yes in their next message.';
