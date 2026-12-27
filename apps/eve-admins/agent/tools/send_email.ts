import { defineTool } from 'eve/tools';
import { always } from 'eve/tools/approval';
import { z } from 'zod';

import { withPermission } from '@workspace/records/utils/permission';

import { readFile } from '@/agent/lib/multimedia';
import { workspace } from '@/agent/lib/records';
import { env } from '@/env';

const from = 'Tokito from Motakaro <tokito@mail.motakaro.com>';

export default defineTool({
  description: 'Send an email from Motakaro with Resend. The user reads and approves it before it is sent, so do not ask for permission or write it in the chat first. Answers can not be received.',
  inputSchema: z.object({
    to: z.array(z.email()).min(1).max(50).describe('Addresses given by the user, never guessed. All of them see each other'),
    subject: z.string().min(1).describe('In the language of the recipient'),
    text: z.string().min(1).describe('Whole email in plain text, without Markdown, signed by Tokito unless the user asks for another name'),
    files: z.array(z.object({ name: z.string().describe('Its title, so the user knows which one it is'), source: z.string().describe('Id of a generated file or one of the library, or path of an attached one') })).describe('Files to attach, or an empty list')
  }),
  label: {
    start: ({ subject }) => `Send ${subject}`
  },
  approval: {
    request: withPermission(workspace, always()),
    prompt: ({ input }) => `To: ${input.to.join(', ')}\nSubject: ${input.subject}\n${input.files.length ? `Files: ${input.files.map((file) => file.name).join(', ')}\n` : ''}\n${input.text}`
  },
  async execute({ to, subject, text, files }, ctx) {
    // Obtain Files
    const sources = await Promise.all(files.map((file) => readFile(file.source, ctx)));
    const attachments = sources.map(({ name, data }) => ({ filename: name, content: Buffer.from(data).toString('base64') }));

    // Send Email, the Key Avoids Sending It Twice
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': `${ctx.session.id}/${ctx.callId}` },
      body: JSON.stringify({ from, to, subject, text, attachments }),
      signal: ctx.abortSignal
    });
    const result = (await response.json()) as { id: string; message?: string };
    if (!response.ok) throw new Error(result.message ?? `Email not sent with ${response.status}`);

    // Return Email
    return { id: result.id };
  }
});
