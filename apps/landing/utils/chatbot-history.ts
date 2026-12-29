import type { UIMessage } from 'ai';

import { chatbotLimits } from '@/utils/chatbot-limits';

// History Within the Limits

const droppedNote = '[Earlier attachment removed]';

// Attachments as Base64
const filesBudget = chatbotLimits.filesSize * 1.5;

function textLength(parts: UIMessage['parts']) {
  return parts.reduce((total, part) => total + (part.type === 'text' ? part.text.length : 0), 0);
}

export function fitChatbotHistory(messages: UIMessage[]) {
  const history: UIMessage[] = [];
  let filesLeft = filesBudget;
  let textLeft = chatbotLimits.totalText;
  let bytesLeft = chatbotLimits.bodySize - JSON.stringify({ messages: [] }).length;

  // Newest Messages First
  for (const message of messages.slice(-chatbotLimits.messages).reverse()) {
    let parts: UIMessage['parts'];

    if (message.role === 'assistant') {
      // Keep Only Text
      const text = message.parts.map((part) => (part.type === 'text' ? part.text : '')).join('');
      parts = text ? [{ type: 'text', text: text.slice(0, chatbotLimits.assistantText) }] : [];
    } else {
      // Drop Older Files
      parts = message.parts.filter((part) => {
        if (part.type !== 'file') return true;
        if (part.url.length > filesLeft) return false;
        filesLeft -= part.url.length;
        return true;
      });

      // Leave Note
      if (parts.length < message.parts.length) {
        const content = parts.filter((part) => part.type !== 'text' || part.text.trim());
        const canFit = textLength(content) + droppedNote.length <= chatbotLimits.userText;
        parts = canFit ? [...content, { type: 'text', text: droppedNote }] : content;
      }
    }

    // Stop When Full
    const fitted = { ...message, parts };
    textLeft -= textLength(parts);
    bytesLeft -= new TextEncoder().encode(JSON.stringify(fitted)).length + 1;
    if (textLeft < 0 || bytesLeft < 0) break;

    history.unshift(fitted);
  }

  return history;
}
