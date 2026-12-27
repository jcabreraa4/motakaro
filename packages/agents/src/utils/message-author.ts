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

// Messages Without a Turn Are Still Being Sent by You
function messageSender(agent: UseEveAgentReturn, message: EveMessage, userId?: string | null) {
  if (message.metadata?.imported) return;
  if (!message.metadata?.turnId) return userId;
  return messageDelivery(agent, message)?.principal?.id.split(':').at(-1); // Clients Carry Their Organization
}

export function messageAuthor(agent: UseEveAgentReturn, message: EveMessage, userId?: string | null, members?: Member[] | null) {
  const sender = messageSender(agent, message, userId);
  return sender && members ? findAuthor(sender, members) : undefined;
}

// Answers Only Name Their Author When Several Members Write
export function severalAuthors(agent: UseEveAgentReturn) {
  const senders = deliveries(agent.view).flatMap((item) => (item.parts && item.principal ? item.principal.id : []));
  return new Set(senders).size > 1;
}
