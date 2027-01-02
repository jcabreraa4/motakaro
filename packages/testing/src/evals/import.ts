import { defineEval } from 'eve/evals';
import { satisfies } from 'eve/evals/expect';

import type { EvalConfig } from '@workspace/testing/evals/config';
import { createName, findPeople } from '@workspace/testing/utils/test-records';

export default defineEval<EvalConfig>({
  description: 'Creates a list of prospects in one call, with one approval.',
  async test(t) {
    const surname = createName('').trim();

    const turn = await t.send(`Add these prospects to our CRM, without more data: Ana ${surname}, Luis ${surname} and Marta ${surname}`);
    await turn.session.requireInteraction({ toolName: 'import_records' });
    await turn.session.respondAll('approve');
    turn.session.succeeded();
    t.calledTool('import_records', { count: 1 });
    t.notCalledTool('create_record');
    t.check(
      await findPeople(t.context.person),
      satisfies((people: { surname: string }[]) => people.filter((person) => person.surname === surname).length === 3, 'the three prospects exist')
    );
  }
});
