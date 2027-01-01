import { env } from '../env';

export async function signText(text: string, secret = env.CALCOM_WEBHOOK_SECRET, hash = 'SHA-256') {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(text));
  return Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Tokens of an Organization or Motakaro

// Proves Its Origin
export async function createToken(organizationId: string) {
  return `${organizationId}.${await signText(`organization:${organizationId}`)}`;
}

export async function verifyToken(token: unknown) {
  if (typeof token !== 'string') return;
  const organizationId = token.split('.')[0]!;
  if (token === (await createToken(organizationId))) return organizationId;
}

// Signed Webhooks

// Svix or Standard Webhooks
export async function verifyWebhook<Event>(request: Request, prefix: 'svix' | 'webhook', secret: string): Promise<Event | null> {
  try {
    // Obtain Payload
    const payload = await request.text();

    // Verify Headers
    const id = request.headers.get(`${prefix}-id`);
    const timestamp = request.headers.get(`${prefix}-timestamp`);
    const signature = request.headers.get(`${prefix}-signature`);
    if (!id || !timestamp || !signature) return null;

    // Check Timestamp
    const diff = Math.abs(Date.now() / 1000 - Number(timestamp));
    if (!(diff <= 300)) return null;

    // Obtain Secret
    const raw = Uint8Array.from(atob(secret.replace('whsec_', '')), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);

    // Compute Signature
    const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${id}.${timestamp}.${payload}`));
    const expected = btoa(String.fromCharCode(...new Uint8Array(signed)));

    // Compare Signatures
    const received = signature.split(' ').map((s) => s.split(',')[1]);
    if (!received.includes(expected)) return null;

    return JSON.parse(payload) as Event;
  } catch {
    return null;
  }
}
