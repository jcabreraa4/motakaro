import { createClerkClient } from '@clerk/backend';
import type { AuthFn } from 'eve/channels/auth';
import type { SessionAuthContext } from 'eve/context';

import { formatDate, readTimeZone } from '@workspace/records/utils/dates';
import { type Caller, isFromTelegram, isTelegram } from '@workspace/records/utils/medium';

import { readCode } from '@/agent/lib/telegram';
import { env } from '@/env';

const origin = env.CORS_ORIGINS.split(',');

export const cors = {
  origin,
  methods: ['GET', 'POST'],
  allowHeaders: ['authorization', 'content-type', 'x-time-zone']
};

const clerk = createClerkClient({
  secretKey: env.CLERK_SECRET_KEY,
  publishableKey: env.CLERK_PUBLISHABLE_KEY
});

// Clerk Session Token
async function verifySession(request: Request) {
  const state = await clerk.authenticateRequest(request, { acceptsToken: 'session_token', authorizedParties: origin });
  return state.isAuthenticated ? state.toAuth() : null;
}

export const clerkAuth: AuthFn<Request> = async (request) => {
  const session = await verifySession(request);
  if (!session) return null;

  const { userId, sessionId } = session;

  return {
    authenticator: 'clerk',
    principalType: 'user',
    principalId: userId,
    attributes: { userId, sessionId, timeZone: readTimeZone(request.headers.get('x-time-zone')) }
  };
};

export async function requestToken(request: Request) {
  const session = await verifySession(request);
  return session?.getToken({ template: 'convex' });
}

export async function sessionToken(sessionId: string) {
  const { jwt } = await clerk.sessions.getToken(sessionId, 'convex');
  return jwt;
}

export async function describeAuthor(userId: string) {
  const { fullName, primaryEmailAddress } = await clerk.users.getUser(userId);
  return `${fullName} (${primaryEmailAddress?.emailAddress})`;
}

// Telegram Saved as the External Id

export async function findOwner(userId: string) {
  return await clerk.users.getUser(userId);
}

async function findByTelegram(telegramId: string) {
  const { data } = await clerk.users.getUserList({ externalId: [telegramId] });
  return data[0];
}

export async function connectTelegram(code: string, telegramId: string) {
  // Verify Link
  const { userId, isValid } = readCode(code);
  const owner = await findOwner(userId).catch(() => null);
  if (!owner || !isValid(owner)) return false;

  // Move Telegram
  const previous = await findByTelegram(telegramId);
  if (previous) await disconnectTelegram(previous.id);
  await clerk.users.updateUser(owner.id, { externalId: telegramId });
  return true;
}

export async function disconnectTelegram(userId: string) {
  await clerk.users.updateUser(userId, { externalId: '' });
}

// Null for Strangers
export async function findTelegramSession(telegramId: string) {
  const user = await findByTelegram(telegramId);
  if (!user) return null;

  // Obtain Last Session
  const { data: sessions } = await clerk.sessions.getSessionList({ userId: user.id, status: 'active' });
  const session = sessions.sort((a, b) => b.lastActiveAt - a.lastActiveAt)[0];
  return { userId: user.id, token: session && (await sessionToken(session.id)) };
}

// Conversation They Are In

interface TelegramThread {
  day: string; // Only Lasts That One
  conversation: string;
}

const dayStart = 4 * 60 * 60 * 1000; // Nights Stay Together

const getDay = () => formatDate(Date.now() - dayStart, readTimeZone(undefined)).slice(0, 10); // Telegram Never Says Where

async function openConversation(userId: string, conversation: string) {
  const telegramThread: TelegramThread = { day: getDay(), conversation };
  await clerk.users.updateUserMetadata(userId, { privateMetadata: { telegramThread } });
}

export async function startThread(userId: string, messageId: string) {
  await openConversation(userId, `${getDay()}:${messageId}`);
}

// New One Each Day
export async function readConversation(telegramId: string) {
  const user = await findByTelegram(telegramId);
  if (!user) return ''; // Disconnected

  const thread = user.privateMetadata.telegramThread as TelegramThread | undefined;
  return thread?.day === getDay() ? thread.conversation : getDay();
}

// Back to It by Replying
export async function reopenConversation({ session }: Caller) {
  const { current, initiator } = session.auth;
  const conversation = initiator?.attributes.conversation;
  if (!current || !conversation || conversation === current.attributes.conversation) return;

  const userId = await readPerson(current);
  if (userId) await openConversation(userId, String(conversation));
}

// Chat Where the Turn Is Seen
export async function findChat({ session }: Caller) {
  const { current, initiator } = session.auth;
  if (isTelegram({ session })) return String(current!.attributes.chat_id);

  // Written in the App
  const { conversation, user_id: telegramId } = initiator?.attributes ?? {};
  if (!conversation || conversation !== (await readConversation(String(telegramId)))) return null;
  return String(initiator!.attributes.chat_id);
}

// Who Writes

export async function readPerson(auth: SessionAuthContext) {
  const { userId, user_id: telegramId } = auth.attributes;
  const id = isFromTelegram(auth) ? (await findByTelegram(String(telegramId)))?.id : userId;
  return typeof id === 'string' ? id : null;
}

export async function readToken({ session }: Caller) {
  const { sessionId, user_id: telegramId } = session.auth.current?.attributes ?? {};
  if (isTelegram({ session })) return (await findTelegramSession(String(telegramId)))?.token;
  if (typeof sessionId === 'string') return await sessionToken(sessionId);
}
