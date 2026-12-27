import { defineTool } from 'eve/tools';
import { always } from 'eve/tools/approval';
import { z } from 'zod';

import { env } from '@/env';

const from = 'Tokito from Motakaro <tokito@mail.motakaro.com>';

export default defineTool({
  description: 'Send an email from Motakaro. The user reads and approves it before it is sent, so do not ask for permission or write it in the chat first. Answers can not be received.',
  inputSchema: z.object({
    to: z.array(z.email()).min(1).max(50).describe('Addresses given by the user, never guessed. All of them see each other'),
    subject: z.string().min(1).describe('In the language of the recipient'),
    text: z.string().min(1).describe('Whole email in plain text, without Markdown, signed by Tokito unless the user asks for another name')
  }),
  label: {
    start: ({ subject }) => `Send ${subject}`
  },
  approval: {
    request: always(),
    prompt: ({ input }) => `To: ${input.to.join(', ')}\nSubject: ${input.subject}\n\n${input.text}`
  },
  async execute({ to, subject, text }, ctx) {
    // Send Email, the Key Avoids Sending It Twice
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': `${ctx.session.id}/${ctx.callId}` },
      body: JSON.stringify({ from, to, subject, text }),
      signal: ctx.abortSignal
    });
    const result = (await response.json()) as { id: string; message?: string };
    if (!response.ok) throw new Error(result.message ?? `Email not sent with ${response.status}`);

    // Return Email
    return { id: result.id };
  }
});
