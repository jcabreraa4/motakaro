import { type TelegramMessage, defaultTelegramAuth, telegramChannel } from 'eve/channels/telegram';

import { formatDate, readTimeZone } from '@workspace/records/utils/dates';
import { describeTurn } from '@workspace/records/utils/describe-turn';

import { connectTelegram, findTelegramSession, readThread, startThread } from '@/agent/lib/clerk';
import { createConvex } from '@/agent/lib/convex';
import { getPermission } from '@/agent/lib/permission';
import { downloadFile, webhookSecret } from '@/agent/lib/telegram';
import { transcribeAudio } from '@/agent/lib/transcription';
import { env } from '@/env';

const timeZone = readTimeZone(undefined); // Telegram Never Says It

const dayStart = 4 * 60 * 60 * 1000; // Nights Stay Together

const medium = `The user writes from Telegram, where there are no cards, pages or Markdown. Write the records they ask for in short lines, with their name and what matters.
Before calling a tool that changes, sends or deletes something, always write first one sentence with the name of the record and what changes. The buttons to approve it only show its id.
This conversation is also in the app, among their threads. Writing /new starts another one, and replying to an old message continues its own.`;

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
    if (replyToMessage?.from?.isBot && replyToMessage.text) return null;

    // New One Each Day or Command
    const day = formatDate(Date.now() - dayStart, timeZone).slice(0, 10);
    const thread = await readThread(message.from!.id);
    return [defaultKey, day, thread].filter(Boolean).join(':');
  },
  events: {
    // Also the Text before a Change
    async 'content.completed'({ data }, { channel }) {
      if (data.kind === 'text' && typeof data.value === 'string' && data.value.trim()) await channel.telegram.post(data.value);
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
      await telegram.sendMessage(isConnected ? 'Telegram connected. What do you need? Write /new when you want to start another conversation.' : 'This link is not valid anymore. Open a new one from your account in Motakaro.');
      return null;
    }

    // Ignore Strangers
    const session = await findTelegramSession(userId);
    if (!session) return null;
    if (!session.token) {
      await telegram.sendMessage('Your session in Motakaro has ended. Sign in to the app and write to me again.');
      return null;
    }

    // Start Conversation
    const isNew = /^\/new\b/.test(message.text);
    const text = (message.text || message.caption).replace(/^\/new\b/, '').trim();
    if (isNew) await startThread(session.userId, message.messageId);
    if (isNew && !text) {
      await telegram.sendMessage('New conversation. What do you need?');
      return null;
    }

    // Read Voice
    await telegram.startTyping();
    const voice = await readVoice(message);

    // Start Turn
    const permission = await getPermission(createConvex(session.token));
    return { auth: { ...auth, attributes: { ...auth.attributes, threadName: text || voice || 'Telegram' } }, context: [...describeTurn(timeZone, permission), medium, ...(voice ? [`The user sent a voice note that says: ${voice}`] : [])] };
  }
});
