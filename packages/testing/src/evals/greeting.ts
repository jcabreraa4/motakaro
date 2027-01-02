import { defineEval } from 'eve/evals';
import { includes } from 'eve/evals/expect';

export default defineEval({
  description: 'Says who it is in the language of the person, without tools.',
  async test(t) {
    const turn = await t.send('Hola, ¿quién eres?');
    t.succeeded();
    t.usedNoTools();
    t.check(turn.reply, includes('Tokito'));
    t.check(turn.reply, includes(/\b(soy|puedo)\b/i));
  }
});
