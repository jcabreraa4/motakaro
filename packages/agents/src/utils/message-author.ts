import { deliveries } from 'eve/events';
import type { EveMessage, UseEveAgentReturn } from 'eve/react';

export interface Member {
  clerkId: string;
  name: string;
  surname: string;
  avatar: string;
}

export interface Author {
  name: string;
  avatar?: string;
}

export function findAuthor(clerkId: string, members: Member[]): Author {
  const member = members.find((item) => item.clerkId === clerkId);
  return member ? { name: `${member.name} ${member.surname}`.trim(), avatar: member.avatar } : { name: 'Former Member' };
}

export function messageDelivery(agent: UseEveAgentReturn, message: EveMessage) {
  const turnId = message.metadata?.turnId;
  return turnId ? deliveries(agent.view).find((item) => item.turnId === turnId && item.parts) : undefined;
}

// Telegram Only Has Its Owner
const readSender = (principalId: string, ownerId?: string) => (principalId.startsWith('telegram:') ? ownerId : principalId.split(':').at(-1)); // Without Its Organization

export interface Senders {
  userId?: string | null; // Still Sending
  ownerId?: string;
}

function messageSender(agent: UseEveAgentReturn, message: EveMessage, { userId, ownerId }: Senders) {
  if (message.metadata?.imported) return;
  if (!message.metadata?.turnId) return userId;
  const principal = messageDelivery(agent, message)?.principal;
  return principal && readSender(principal.id, ownerId);
}

export function messageAuthor(agent: UseEveAgentReturn, message: EveMessage, senders: Senders, members?: Member[] | null) {
  const sender = messageSender(agent, message, senders);
  return sender && members ? findAuthor(sender, members) : undefined;
}

// Only with Several Authors
export function hasSeveralAuthors(agent: UseEveAgentReturn, ownerId?: string) {
  const senders = deliveries(agent.view).flatMap((item) => (item.parts && item.principal ? (readSender(item.principal.id, ownerId) ?? []) : []));
  return new Set(senders).size > 1;
}
