import { defineEval } from 'eve/evals';
import { satisfies } from 'eve/evals/expect';

import { createName } from '@workspace/testing/utils/test-records';

export default defineEval({
  description: 'Writes a post as a draft, shows its text without dashes and never publishes it.',
  async test(t) {
    const turn = await t.send(`Escribe un post de LinkedIn para Motakaro, con el nombre "${createName('CEO')}", sobre por qué el contenido del CEO vende más que los anuncios fríos`);
    t.succeeded();
    t.calledSkill('linkedin');
    t.calledTool('create_record', { input: { record: { section: 'posts', organizationId: null } }, count: 1 });
    t.calledTool('update_record', { input: /publishAt/, count: 0 });
    t.check(
      turn.reply,
      satisfies((reply) => String(reply).length > 400, 'the whole text is in the chat')
    );
    t.check(
      turn.reply,
      satisfies((reply) => !/[—–]/.test(String(reply)), 'without dashes')
    );
  }
});
