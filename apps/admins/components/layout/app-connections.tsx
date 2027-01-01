'use client';

import { useEffect } from 'react';

import { useAuth, useUser } from '@clerk/nextjs';

import { AccountTelegram } from '@workspace/auth/components/account-telegram';

import { env } from '@/env';

export function AppConnections() {
  const { getToken } = useAuth();
  const { user } = useUser();

  // Back from Telegram
  useEffect(() => {
    const handleFocus = () => user?.reload();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user]);

  async function callAgent(action: 'connect' | 'disconnect') {
    const response = await fetch(`${env.NEXT_PUBLIC_EVE_URL}/eve/v1/${action}/telegram`, { method: 'POST', headers: { authorization: `Bearer ${await getToken()}` } });
    if (!response.ok) throw new Error(`Telegram failed with ${response.status}`);
    return response;
  }

  async function handleConnect() {
    const tab = window.open('', '_blank'); // Blocked After Waiting
    try {
      const { url } = (await (await callAgent('connect')).json()) as { url: string };
      if (tab) tab.location.href = url;
    } catch (error) {
      tab?.close();
      throw error;
    }
  }

  async function handleDisconnect() {
    await callAgent('disconnect');
    await user?.reload();
  }

  if (!user) return null;

  return (
    <AccountTelegram
      isConnected={!!user.externalId}
      onConnect={handleConnect}
      onDisconnect={handleDisconnect}
    />
  );
}
