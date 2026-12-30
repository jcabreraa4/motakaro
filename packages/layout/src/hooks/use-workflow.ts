import { useState } from 'react';

import { useAction } from 'convex/react';
import type { FunctionArgs, FunctionReference, FunctionReturnType } from 'convex/server';

import { showConvexError } from '@workspace/sentry/utils/show-error';

// Runs a Process with AI
export function useWorkflow<Workflow extends FunctionReference<'action'>>(workflow: Workflow) {
  const runAction = useAction(workflow);

  const [loading, setLoading] = useState(false);

  async function runWorkflow(args: FunctionArgs<Workflow>, onSuccess: (result: FunctionReturnType<Workflow>) => void) {
    setLoading(true);
    await runAction(args).then(onSuccess).catch(showConvexError);
    setLoading(false);
  }

  return { runWorkflow, loading };
}
