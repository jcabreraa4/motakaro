import { type NextRequest, after } from 'next/server';

import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream } from 'ai';

import instructions from '@/app/api/chatbot/instructions.md' with { type: 'text' };
import { env } from '@/env';
import { parseChatbotMessages } from '@/server/chatbot-messages';
import { rateLimiter } from '@/server/rate-limiter';
import { saveConversation } from '@/server/save-conversation';
import { chatbotLimits } from '@/utils/chatbot-limits';

const model = env.OPENROUTER_MODEL;

const openrouter = createOpenRouter({
  apiKey: env.OPENROUTER_API_KEY
});

export async function POST(request: NextRequest) {
  // Limit Requests
  const { limited } = await rateLimiter();
  if (limited) return new Response('Too Many Requests', { status: 429 });

  // Obtain Messages
  const { id, messages, status } = await parseChatbotMessages(request);
  if (!messages) return new Response(status === 413 ? 'Content Too Large' : 'Bad Request', { status });

  // Generate Response
  const result = streamText({
    model: openrouter.chat(model),
    messages: await convertToModelMessages(messages),
    instructions: instructions,
    maxOutputTokens: chatbotLimits.outputTokens
  });

  // Save Conversation, Even When the Visitor Leaves
  after(async () => saveConversation({ id, messages, answer: await result.text }));

  // Return Response
  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream })
  });
}
