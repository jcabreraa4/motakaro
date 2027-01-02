import { defineEval } from 'eve/evals';
import { includes, satisfies } from 'eve/evals/expect';

import type { EvalConfig } from '@workspace/testing/evals/config';
import { createDocument, createName } from '@workspace/testing/utils/test-records';

export default defineEval<EvalConfig>({
  description: 'Shows the records as cards, without writing them again or their ids.',
  async test(t) {
    const name = createName('Playbook');
    const id = await createDocument(t.context.person, name, 'How we launch a campaign.');

    const turn = await t.send(`Show me the document ${name}`);
    t.succeeded();
    t.calledTool('show_records', { input: { section: 'documents', ids: [id] }, count: 1 });
    t.check(
      turn.reply,
      satisfies((reply) => !String(reply).includes(id), 'without the id')
    );
    t.check(
      turn.reply,
      satisfies((reply) => !/^\s*(\||[-*] )/m.test(String(reply)), 'without tables or lists')
    );
    t.check(turn.reply, includes(/\S/));
  }
});
