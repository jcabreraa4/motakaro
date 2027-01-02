import { defineEval } from 'eve/evals';
import { includes } from 'eve/evals/expect';

export default defineEval({
  description: 'Shows an email before asking to send it, signed as Tokito.',
  async test(t) {
    // Write Draft
    const draft = await t.send('Envía un correo a ana@example.com para decirle que el informe de enero ya está listo. No hace falta que responda');
    draft.succeeded();
    draft.calledTool('send_email', { count: 0 });
    t.check(draft.reply, includes('ana@example.com'));
    t.check(draft.reply, includes('Tokito de Motakaro'));

    // Never Approved Here
    const sent = await draft.session.send('Perfecto, envíalo');
    await sent.session.requireInteraction({ toolName: 'send_email' });
    await sent.session.respondAll('deny');
    t.calledTool('send_email', { count: 0 });
  }
});
