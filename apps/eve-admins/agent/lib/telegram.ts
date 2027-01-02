import { createHmac } from 'node:crypto';

import { env } from '@/env';

const api = 'https://api.telegram.org';

const commands = [
  { command: 'new', description: 'Start a new thread' },
  { command: 'permission', description: 'Choose what the agent can do' }
];

const maxAge = 10 * 60; // Seconds of a Link

const sign = (text: string) => createHmac('sha256', env.TELEGRAM_BOT_TOKEN).update(text).digest('hex');

// Proves That Telegram Calls
export const webhookSecret = sign('webhook');

async function callTelegram<Result>(method: string, body: object | FormData = {}) {
  const isForm = body instanceof FormData;
  const response = await fetch(`${api}/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    ...(isForm ? { body } : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  });
  const { ok, result, description } = (await response.json()) as { ok: boolean; result: Result; description?: string };
  if (!ok) throw new Error(`Telegram ${method}: ${description}`);
  return result;
}

// Links of One Use

interface Owner {
  id: string;
  externalId: string | null; // Changes When Connected
}

function signOwner({ id, externalId }: Owner, expires: string) {
  return sign(`${id}.${externalId ?? ''}.${expires}`).slice(0, 22); // Telegram Allows 64 Characters
}

export async function createLink(owner: Owner) {
  const { username } = await callTelegram<{ username: string }>('getMe');
  const expires = Math.floor(Date.now() / 1000 + maxAge).toString(36);
  return `https://t.me/${username}?start=${owner.id}-${expires}-${signOwner(owner, expires)}`;
}

export function readCode(code: string) {
  const [userId = '', expires = '', signature] = code.split('-');
  const isCurrent = parseInt(expires, 36) > Date.now() / 1000;
  return { userId, isValid: (owner: Owner) => isCurrent && signature === signOwner(owner, expires) };
}

// Needs a Public Address
export async function registerBot(url: URL) {
  if (url.protocol !== 'https:') return;
  await callTelegram('setMyCommands', { commands });
  await callTelegram('setWebhook', { url: new URL('/eve/v1/telegram', url).href, secret_token: webhookSecret, allowed_updates: ['message', 'callback_query'] });
}

// Files

export async function downloadFile(id: string) {
  const { file_path } = await callTelegram<{ file_path: string }>('getFile', { file_id: id });
  const response = await fetch(`${api}/file/bot${env.TELEGRAM_BOT_TOKEN}/${file_path}`);
  if (!response.ok) throw new Error(`Telegram file: ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

const kinds: Record<string, string> = { 'image/png': 'photo', 'image/jpeg': 'photo', 'image/webp': 'photo', 'image/gif': 'animation', 'audio/mpeg': 'audio', 'audio/mp4': 'audio', 'video/mp4': 'video' };

const voiceRate = 16_000; // Bytes of Each Second

export interface SentFile {
  name: string;
  type: string;
  data: Uint8Array;
  isVoice?: boolean; // Voice Note in Telegram
}

export async function sendFile(chatId: string, { name, type, data, isVoice }: SentFile) {
  const kind = isVoice ? 'voice' : (kinds[type] ?? 'document');
  const form = new FormData();
  form.set('chat_id', chatId);
  form.set(kind, new Blob([new Uint8Array(data)], { type }), name);
  if (isVoice) form.set('duration', String(Math.floor(data.length / voiceRate))); // Empty until Played
  await callTelegram(`send${kind[0]!.toUpperCase()}${kind.slice(1)}`, form);
}
