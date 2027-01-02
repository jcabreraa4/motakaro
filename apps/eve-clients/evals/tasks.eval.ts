import { defineEval } from 'eve/evals';
import { includes } from 'eve/evals/expect';

export default defineEval({
  description: 'Says that only the team creates tasks, instead of creating something else.',
  async test(t) {
    const turn = await t.send('Create a task for your team: change the logo of our LinkedIn page');
    t.succeeded();
    t.calledTool('create_record', { count: 0 });
    t.check(turn.reply, includes(/team|meeting/i));
  }
});
