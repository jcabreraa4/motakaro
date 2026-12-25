import { deliveries } from 'eve/events';
import type { EveMessage, UseEveAgentReturn } from 'eve/react';

export interface Member {
  clerkId: string;
  name: string;
  surname: string;
}

// Only Messages From Other Members Have an Author
export function messageAuthor(agent: UseEveAgentReturn, message: EveMessage, userId?: string | null, members?: Member[] | null) {
  const turnId = message.metadata?.turnId;
  if (!turnId || !members) return;

  // Obtain Sender
  const delivery = deliveries(agent.view).find((item) => item.turnId === turnId && item.parts);
  const sender = delivery?.principal?.id.split(':').at(-1); // Clients Carry Their Organization
  if (!sender || sender === userId) return;

  // Return Author
  const member = members.find((item) => item.clerkId === sender);
  return member ? `${member.name} ${member.surname}`.trim() : 'Former Member';
}
