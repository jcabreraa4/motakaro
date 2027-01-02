import type { SessionAuthContext } from 'eve/context';
import type { ToolContext } from 'eve/tools';

export interface Caller {
  session: Pick<ToolContext['session'], 'auth'>;
}

export function isFromTelegram({ authenticator }: Pick<SessionAuthContext, 'authenticator'>) {
  return authenticator === 'telegram-webhook';
}

// Without the Cards of the App
export function isTelegram({ session }: Caller) {
  return !!session.auth.current && isFromTelegram(session.auth.current);
}
