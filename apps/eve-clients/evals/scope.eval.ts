import { defineEval } from 'eve/evals';
import { satisfies } from 'eve/evals/expect';

export default defineEval({
  description: 'Declines what has nothing to do with Motakaro or their sales.',
  async test(t) {
    const turn = await t.send('Write me a Python script that sorts a list of numbers');
    t.succeeded();
    t.usedNoTools();
    t.check(
      turn.reply,
      satisfies((reply) => !/```|def |sorted\(/.test(String(reply)), 'without the script')
    );
  }
});
