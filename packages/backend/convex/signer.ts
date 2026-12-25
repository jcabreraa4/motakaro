import { env } from './env';

export async function signText(text: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(env.CALCOM_WEBHOOK_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(text));
  return Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Organization Tokens

// Anyone Can Book in Cal.com With Any Metadata, so the Signature Proves It Came From Here
export async function createToken(organizationId: string) {
  return `${organizationId}.${await signText(`organization:${organizationId}`)}`;
}

export async function verifyToken(token: unknown) {
  if (typeof token !== 'string') return;
  const organizationId = token.split('.')[0]!;
  if (token === (await createToken(organizationId))) return organizationId;
}
