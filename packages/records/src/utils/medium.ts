import type { ToolContext } from 'eve/tools';

export interface Caller {
  session: Pick<ToolContext['session'], 'auth'>;
}

// Without the Cards of the App
export function isTelegram({ session }: Caller) {
  return session.auth.current?.authenticator === 'telegram-webhook';
}
