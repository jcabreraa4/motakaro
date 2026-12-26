import type { UIMessage } from 'ai';
import { z } from 'zod';

import { chatbotLimits } from '@/utils/chatbot-limits';

// Unknown keys are stripped, so clients cannot send provider options

const textPart = z.object({ type: z.literal('text'), text: z.string() });

// Only inline files, a remote url would be fetched by the server or the provider
const filePart = z
  .object({
    type: z.literal('file'),
    mediaType: z.string().refine((type) => chatbotLimits.fileTypes.includes(type)),
    filename: z.string().max(255).optional(),
    url: z.string()
  })
  .refine((part) => part.url.startsWith(`data:${part.mediaType};base64,`));

// Sent back by the chat history, but not needed by the model
const ignoredPart = z.object({ type: z.enum(['step-start', 'reasoning']) });

function textLength(parts: { type: string; text?: string }[]) {
  return parts.reduce((total, part) => total + (part.text?.length ?? 0), 0);
}

const userMessage = z.object({
  role: z.literal('user'),
  parts: z
    .array(z.discriminatedUnion('type', [textPart, filePart]))
    .min(1)
    .max(chatbotLimits.files + 1)
    .refine((parts) => textLength(parts) <= chatbotLimits.userText)
    .refine((parts) => parts.some((part) => part.type === 'file' || part.text.trim()))
});

const assistantMessage = z.object({
  role: z.literal('assistant'),
  parts: z
    .array(z.discriminatedUnion('type', [textPart, ignoredPart]))
    .max(100)
    .transform((parts) => parts.filter((part) => part.type === 'text'))
    .refine((parts) => textLength(parts) <= chatbotLimits.assistantText)
});

const chatbotBody = z.object({
  id: z.string().min(1).max(64),
  messages: z
    .array(z.discriminatedUnion('role', [userMessage, assistantMessage]))
    .min(1)
    .max(chatbotLimits.messages)
    .refine((messages) => messages.at(-1)?.role === 'user')
    .refine((messages) => messages.reduce((total, message) => total + textLength(message.parts), 0) <= chatbotLimits.totalText)
});

type ChatbotMessages = { id: string; messages: Omit<UIMessage, 'id'>[]; status?: never } | { id?: never; messages?: never; status: 400 | 413 };

export async function parseChatbotMessages(request: Request): Promise<ChatbotMessages> {
  // Check Size
  if (Number(request.headers.get('content-length')) > chatbotLimits.bodySize) return { status: 413 };
  const body = await request.arrayBuffer();
  if (body.byteLength > chatbotLimits.bodySize) return { status: 413 };

  try {
    // Validate Messages
    const { id, messages } = chatbotBody.parse(JSON.parse(new TextDecoder().decode(body)));

    // Return Messages
    return { id, messages: messages.filter((message) => message.parts.length > 0) };
  } catch {
    return { status: 400 };
  }
}
