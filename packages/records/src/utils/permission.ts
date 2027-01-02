import type { ApprovalPolicy, ApprovalResponsePolicy } from 'eve/tools/approval';

import type { Workspace } from '@workspace/records/workspace';

// For Tools with Effects
export function withPermission<T>(workspace: Pick<Workspace, 'getPermission'>, policy: ApprovalPolicy<T>): ApprovalPolicy<T> {
  return async (ctx) => {
    const permission = await workspace.getPermission(ctx);
    if (permission === 'read') return { type: 'denied', reason: 'The user only allows reading now. Tell them that they can change it under the message box, and do not try another way.' };
    if (permission === 'full') return 'approved';
    return await policy(ctx);
  };
}

// Who Asked, from the App or Telegram
export function samePerson<T>({ readPerson }: Pick<Workspace, 'readPerson'>): ApprovalResponsePolicy<T> {
  return async ({ request, response }) => {
    const [asked, answered] = await Promise.all([request.principal && readPerson(request.principal), readPerson(response.principal)]);
    return asked && asked === answered ? { status: 'allowed' } : { status: 'rejected', reason: 'Only the person who asked for it can answer.' };
  };
}
