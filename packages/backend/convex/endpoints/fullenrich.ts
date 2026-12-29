import { internal } from '../_generated/api';
import { httpAction } from '../_generated/server';
import { env } from '../env';
import type { EnrichResult } from '../services/fullenrich';
import { signText } from '../utils/signer';

// FullEnrich Sync (/fullenrich-sync)

export const fullenrichSync = httpAction(async (ctx, request) => {
  // Verify Request
  const body = await request.text();
  if (request.headers.get('x-signature-sha1') !== (await signText(body, env.FULLENRICH_API_KEY, 'SHA-1'))) return new Response('Invalid signature', { status: 401 });

  // Finish Enrichments
  const { status, data } = JSON.parse(body) as EnrichResult;
  for (const { custom, contact_info: contact, profile } of data) {
    if (!custom?.person_id) continue; // Not from the App
    const email = contact?.most_probable_work_email;
    const job = profile?.employment?.current;

    await ctx.runMutation(internal.people.internalFinish, {
      id: custom.person_id,
      hasFailed: status !== 'FINISHED',
      email: email && !email.status.startsWith('INVALID') ? email.email : undefined,
      phone: contact?.most_probable_phone?.number,
      linkedin: profile?.social_profiles?.professional_network?.url,
      role: job?.title,
      company: job?.company?.name,
      website: job?.company?.domain
    });
  }

  // Return Success
  return new Response(null, { status: 200 });
});
