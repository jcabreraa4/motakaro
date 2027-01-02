import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { createLink, readCode } from '@/agent/lib/telegram';

vi.mock('@/env', () => ({ env: { TELEGRAM_BOT_TOKEN: 'token' } }));

const owner = { id: 'user_1', externalId: null };

const openLink = async () => new URL(await createLink(owner)).searchParams.get('start')!;

describe('Telegram links', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', async () => Response.json({ ok: true, result: { username: 'motakaro_bot' } }));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  test('connect only their owner, and only once', async () => {
    const { userId, isValid } = readCode(await openLink());
    expect(userId).toBe(owner.id);
    expect(isValid(owner)).toBe(true);

    // Another Person or Already Connected
    expect(isValid({ ...owner, id: 'user_2' })).toBe(false);
    expect(isValid({ ...owner, externalId: 'telegram:1' })).toBe(false);
  });

  test('close after ten minutes', async () => {
    const code = await openLink();
    vi.advanceTimersByTime(9 * 60 * 1000);
    expect(readCode(code).isValid(owner)).toBe(true);
    vi.advanceTimersByTime(60 * 1000);
    expect(readCode(code).isValid(owner)).toBe(false);
  });

  test('can not be written by hand', async () => {
    const [id, expires, signature] = (await openLink()).split('-');
    const later = (parseInt(expires!, 36) + 3600).toString(36);
    for (const code of ['', id!, `${id}-${expires}`, `${id}-${expires}-`, `${id}-${later}-${signature}`, `${id}--${signature}`]) expect(readCode(code).isValid(owner)).toBe(false);
  });
});
