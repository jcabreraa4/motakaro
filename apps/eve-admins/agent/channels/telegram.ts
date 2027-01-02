import { type TelegramEventContext, type TelegramMessage, defaultTelegramAuth, telegramChannel } from 'eve/channels/telegram';
import { call, deliveries } from 'eve/events';
import { toolResultFrom } from 'eve/tools';

import { uploadAttachments } from '@workspace/records/utils/attachments';
import { readTimeZone } from '@workspace/records/utils/dates';
import { describeTurn } from '@workspace/records/utils/describe-turn';
import { isTelegram } from '@workspace/records/utils/medium';

import { connectTelegram, findChat, findTelegramSession, readConversation, reopenConversation, startThread } from '@/agent/lib/clerk';
import { createConvex } from '@/agent/lib/convex';
import { getPermission, permissionButtons, permissionText, readPermission, setPermission } from '@/agent/lib/permission';
import { analyticsTable, recordsTable } from '@/agent/lib/tables';
import { downloadFile, webhookSecret } from '@/agent/lib/telegram';
import { transcribeAudio } from '@/agent/lib/transcription';
import showAnalytics from '@/agent/tools/show_analytics';
import showRecords from '@/agent/tools/show_records';
import { env } from '@/env';

const timeZone = readTimeZone(undefined); // Telegram Never Says It

const medium = `The user writes from Telegram, where there are no pages. They see the cards of show_records and show_analytics as a table, so use them as always and never write that table yourself. Write in Markdown, with short lists, since the screen is narrow.
Before calling a tool that changes, sends or deletes something, always write first one sentence with the name of the record and what changes. The buttons to approve it only show its id.
This conversation is also in the app, among their threads. Writing /new starts another one, and replying to an old message goes back to its own. What you can do is changed by writing /permission, not under a message box.`;

const voiceNote = 'The user sent this message as a voice note, and its text is the transcription. They already read it, so answer it as any other message.';

const newThread = 'New thread started!';

// Sent outside a Conversation
const isNotice = (text: string) => text === newThread || text === permissionText || text.startsWith('🎙️');

// With Format and Tables
async function post({ telegram, continuation }: TelegramEventContext, text: string) {
  const prices = text.replace(/(?<!\\)\$(?=\d)/g, '\\$'); // Not Formulas
  const markdown = prices.includes('```') ? prices : prices.replace(/(?<=[^\n|])\n(?=[\p{L}\p{Extended_Pictographic}¿¡"(])/gu, '\n\n'); // Lines Stay Apart
  const { ok, body } = await telegram.request('sendRichMessage', { chat_id: telegram.chatId, rich_message: { markdown } });
  if (!ok) return void (await telegram.post(text));

  // Continued by Replying
  const { result } = body as { result: { message_id: number } };
  continuation?.alias(answerKey(telegram.chatId, result.message_id));
}

const answerKey = (chatId: string, messageId: number | string) => `answer:${chatId}:${messageId}`;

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
    // Replies Go Back to Their Conversation
    const { replyToMessage, raw } = message;
    if (replyToMessage && (raw.reply_to_message as { rich_message?: object }).rich_message) return answerKey(message.chat.id, replyToMessage.messageId);
    if (replyToMessage?.from?.isBot && replyToMessage.text && !isNotice(replyToMessage.text)) return null;

    return `${defaultKey}:${await readConversation(message.from!.id)}`;
  },
  // From the App Only the Open One
  events: {
    async 'turn.started'({ data }, ctx) {
      const { telegram } = ctx.channel;
      if (isTelegram(ctx)) return void (await Promise.all([telegram.startTyping(), reopenConversation(ctx)]));
      if (!(await findChat(ctx))) return;

      // Show What They Wrote
      const parts = deliveries(ctx.view, { turnId: data.turnId }).flatMap(({ parts }) => parts ?? []);
      const text = parts.map((part) => (part.kind === 'text' ? part.text.trim() : '')).join('');
      if (text) await telegram.post(`💬 "${text}"`);
    },
    async 'call.requested'(_, ctx) {
      if (isTelegram(ctx)) await ctx.channel.telegram.startTyping();
    },
    // Cards as Tables
    async 'call.settled'({ data }, ctx) {
      const settled = call(ctx.view, data.callId);
      const records = toolResultFrom(settled, showRecords)?.output.records;
      const analytics = toolResultFrom(settled, showAnalytics)?.output;
      const table = records?.length ? recordsTable(records) : analytics && analyticsTable(analytics);
      if (table && (await findChat(ctx))) await post(ctx.channel, table);
    },
    // Also the Text before a Change
    async 'content.completed'({ data }, ctx) {
      if (data.kind !== 'text' || typeof data.value !== 'string' || !data.value.trim()) return;
      if (await findChat(ctx)) await post(ctx.channel, data.value);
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

    // Choose Permission
    const convex = createConvex(session.token);
    if (/^\/permission\b/.test(message.text)) {
      await telegram.sendMessage({ text: permissionText, reply_markup: permissionButtons(await getPermission(convex)) });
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

    // Keep the Files
    const files = message.attachments.map(async ({ fileId, fileName = 'photo.jpg', mediaType = 'image/jpeg' }) => ({ name: fileName, type: mediaType, data: await downloadFile(fileId) }));

    // Start Turn
    const [permission, attachments] = await Promise.all([getPermission(convex), uploadAttachments(convex, files)]);
    return {
      auth: { ...auth, attributes: { ...auth.attributes, conversation: await readConversation(userId), threadName: said || 'Telegram', files: attachments } },
      context: [...describeTurn(timeZone, permission), medium, ...(voice ? [voiceNote] : [])]
    };
  },
  async onCallbackQuery({ telegram }, { id, data, from, message }) {
    const permission = readPermission(data);
    const session = await findTelegramSession(from.id);
    if (!permission || !message || !session?.token) return void (await telegram.answerCallbackQuery({ callbackQueryId: id, text: 'Something went wrong.' }));

    // Change Permission
    await setPermission(createConvex(session.token), permission);
    await telegram.answerCallbackQuery({ callbackQueryId: id, text: 'Permission updated.' });
    await telegram.editMessageReplyMarkup({ messageId: message.messageId, replyMarkup: permissionButtons(permission) }).catch(() => null); // Same as Before
  }
});
