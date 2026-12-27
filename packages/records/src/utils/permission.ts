import type { ApprovalPolicy } from 'eve/tools/approval';

import type { Workspace } from '@workspace/records/workspace';

// Every Tool That Changes, Sends or Generates Something Goes Through Here
export function withPermission<T>(workspace: Pick<Workspace, 'getPermission'>, policy: ApprovalPolicy<T>): ApprovalPolicy<T> {
  return async (ctx) => {
    const permission = await workspace.getPermission(ctx);
    if (permission === 'read') return { type: 'denied', reason: 'The user only allows reading now. Tell them that they can change it under the message box, and do not try another way.' };
    if (permission === 'full') return 'approved';
    return await policy(ctx);
  };
}
