import { type TelegramMessage, defaultTelegramAuth, telegramChannel } from 'eve/channels/telegram';
import { deliveries } from 'eve/events';

import { readTimeZone } from '@workspace/records/utils/dates';
import { describeTurn } from '@workspace/records/utils/describe-turn';
import { isTelegram } from '@workspace/records/utils/medium';

import { connectTelegram, findChat, findTelegramSession, readConversation, startThread } from '@/agent/lib/clerk';
import { createConvex } from '@/agent/lib/convex';
import { getPermission } from '@/agent/lib/permission';
import { downloadFile, webhookSecret } from '@/agent/lib/telegram';
import { transcribeAudio } from '@/agent/lib/transcription';
import { env } from '@/env';

const timeZone = readTimeZone(undefined); // Telegram Never Says It

const medium = `The user writes from Telegram, where there are no cards, pages or Markdown. Write the records they ask for in short lines, with their name and what matters.
Before calling a tool that changes, sends or deletes something, always write first one sentence with the name of the record and what changes. The buttons to approve it only show its id.
This conversation is also in the app, among their threads. Writing /new starts another one, and replying to an old message continues its own.`;

const newThread = 'New thread started!';

// Sent outside a Conversation
const isNotice = (text: string) => text === newThread || text.startsWith('🎙️');

// Voice Notes
async function readVoice({ raw }: TelegramMessage) {
  const voice = raw.voice as { file_id: string } | undefined;
  if (!voice) return;

  const response = await transcribeAudio(await downloadFile(voice.file_id), 'ogg');
  if (!response.ok) throw new Error(`Transcription failed with ${response.status}`);
  return ((await response.json()) as { text: string }).text.trim();
}

export default telegramChannel({
  credentials: { botToken: env.TELEGRAM_BOT_TOKEN, webhookSecretToken: webhookSecret },
  async sessionKey({ defaultKey, message }) {
    // Replies Continue Their Conversation
    const { replyToMessage } = message;
    if (replyToMessage?.from?.isBot && replyToMessage.text && !isNotice(replyToMessage.text)) return null;

    return `${defaultKey}:${await readConversation(message.from!.id)}`;
  },
  // From the App Only the Open One
  events: {
    async 'turn.started'({ data }, ctx) {
      const { telegram } = ctx.channel;
      if (isTelegram(ctx)) return await telegram.startTyping();
      if (!(await findChat(ctx))) return;

      // Show What They Wrote
      const parts = deliveries(ctx.view, { turnId: data.turnId }).flatMap(({ parts }) => parts ?? []);
      const written = parts.map((part) => (part.kind === 'text' ? part.text : part.filename)).filter(Boolean);
      if (written.length) await telegram.post(`💬 "${written.join('\n')}"`);
    },
    async 'call.requested'(_, ctx) {
      if (isTelegram(ctx)) await ctx.channel.telegram.startTyping();
    },
    // Also the Text before a Change
    async 'content.completed'({ data }, ctx) {
      if (data.kind !== 'text' || typeof data.value !== 'string' || !data.value.trim()) return;
      if (await findChat(ctx)) await ctx.channel.telegram.post(data.value);
    },
    async 'turn.settled'({ data }, ctx) {
      if (data.outcome === 'failed' && (await findChat(ctx))) await ctx.channel.telegram.post('Something went wrong.');
    }
  },
  async onMessage({ telegram }, message) {
    const userId = message.from?.id;
    const auth = defaultTelegramAuth(message);
    if (!userId || !auth || message.chat.type !== 'private') return null;

    // Connect Person
    const code = message.text.match(/^\/start (\S+)$/)?.[1];
    if (code) {
      const isConnected = await connectTelegram(code, userId);
      await telegram.sendMessage(isConnected ? 'Telegram connected. What do you need? Write /new to start another thread.' : 'This link is not valid anymore. Open a new one from your account in Motakaro.');
      return null;
    }

    // Ignore Strangers
    const session = await findTelegramSession(userId);
    if (!session) return null;
    if (!session.token) {
      await telegram.sendMessage('Your session in Motakaro has ended. Sign in to the app and write to me again.');
      return null;
    }

    // Start Thread
    const isNew = /^\/new\b/.test(message.text);
    const text = (message.text || message.caption).replace(/^\/new\b/, '').trim();
    if (isNew) {
      await startThread(session.userId, message.messageId);
      await telegram.sendMessage({ text: newThread, reply_parameters: { message_id: Number(message.messageId) } });
      if (!text) return null;
    }

    // Read Voice
    await telegram.startTyping();
    const voice = await readVoice(message);
    if (voice === '') {
      await telegram.sendMessage('No speech detected.');
      return null;
    }
    if (voice) await telegram.sendMessage(`🎙️ "${voice}"`);

    // Same Text in the App
    const said = text || voice || '';
    Object.assign(message, { text: said });

    // Start Turn
    const permission = await getPermission(createConvex(session.token));
    return {
      auth: { ...auth, attributes: { ...auth.attributes, conversation: await readConversation(userId), threadName: said || 'Telegram' } },
      context: [...describeTurn(timeZone, permission), medium]
    };
  }
});
