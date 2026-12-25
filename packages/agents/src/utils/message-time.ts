import { format } from 'date-fns';
import type { EveMessage, UseEveAgentReturn } from 'eve/react';

import { messageDelivery } from '@workspace/agents/utils/message-author';

// Messages Without a Delivery Are Being Sent Now
export function messageTime(agent: UseEveAgentReturn, message: EveMessage) {
  return format(new Date(messageDelivery(agent, message)?.startedAt ?? Date.now()), 'MMM dd, HH:mm');
}
