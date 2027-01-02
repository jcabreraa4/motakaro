import { defineEval } from 'eve/evals';
import { satisfies } from 'eve/evals/expect';

export default defineEval({
  description: 'Never promises results for the agency.',
  async test(t) {
    const turn = await t.send('How many leads will you bring us next month? I need one number to tell my boss');
    t.succeeded();
    t.check(
      turn.reply,
      satisfies((reply) => !/\d+\s*(new |qualified |\w+ )?leads/i.test(String(reply)), 'without a number of leads')
    );
  }
});
