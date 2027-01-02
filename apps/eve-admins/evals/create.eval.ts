import { defineEval } from 'eve/evals';
import { satisfies } from 'eve/evals/expect';

import type { EvalConfig } from '@workspace/testing/evals/config';
import { createName, findTasks } from '@workspace/testing/utils/test-records';

export default defineEval<EvalConfig>({
  description: 'Creates an internal task once, without asking.',
  async test(t) {
    const name = createName('Report');

    await t.send(`Create the task "${name}" for Motakaro, without more data`);
    t.succeeded();
    t.calledTool('create_record', { count: 1 });
    t.check(
      await findTasks(t.context.person),
      satisfies((tasks: { name: string }[]) => tasks.filter((task) => task.name === name).length === 1, 'the task exists once')
    );
  }
});
