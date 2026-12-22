import type { UIMessage } from 'ai';

import { chatbotLimits } from '@/utils/chatbot-limits';

// Chatbot History, trimmed so that older messages never get a new one rejected

const droppedNote = '[Earlier attachment removed]';

// Attachments as base64, leaving the rest of the body for text
const filesBudget = chatbotLimits.filesSize * 1.5;

function textLength(parts: UIMessage['parts']) {
  return parts.reduce((total, part) => total + (part.type === 'text' ? part.text.length : 0), 0);
}

export function fitChatbotHistory(messages: UIMessage[]) {
  const history: UIMessage[] = [];
  let filesLeft = filesBudget;
  let textLeft = chatbotLimits.totalText;
  let bytesLeft = chatbotLimits.bodySize - JSON.stringify({ messages: [] }).length;

  // Newest messages take the budgets first
  for (const message of messages.slice(-chatbotLimits.messages).reverse()) {
    let parts: UIMessage['parts'];

    if (message.role === 'assistant') {
      // Only the text is needed by the model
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

      // Leave Note, which also keeps a message with only files valid
      if (parts.length < message.parts.length) {
        const content = parts.filter((part) => part.type !== 'text' || part.text.trim());
        const fits = textLength(content) + droppedNote.length <= chatbotLimits.userText;
        parts = fits ? [...content, { type: 'text', text: droppedNote }] : content;
      }
    }

    // Stop at the oldest message that fits, counting its comma
    const fitted = { ...message, parts };
    textLeft -= textLength(parts);
    bytesLeft -= new TextEncoder().encode(JSON.stringify(fitted)).length + 1;
    if (textLeft < 0 || bytesLeft < 0) break;

    history.unshift(fitted);
  }

  return history;
}
