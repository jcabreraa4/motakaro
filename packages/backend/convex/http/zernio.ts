import { internal } from '../_generated/api';
import { httpAction } from '../_generated/server';
import { env } from '../env';
import { verifyWebhook } from '../signer';
import { zernio } from '../zernio';

interface ZernioEvent {
  type: string;
  data: { object: { id: string } };
}

// Zernio Sync (/zernio-sync)

export const zernioSync = httpAction(async (ctx, request) => {
  // Verify Request
  const event = await verifyWebhook<ZernioEvent>(request, 'webhook', env.ZERNIO_WEBHOOK_SECRET);
  if (!event) return new Response('Invalid signature', { status: 401 });

  // Events Can Arrive Late or Cut, so the Current Data Is Read Again
  const { id } = event.data.object;

  // Account Events
  if (event.type === 'account.connected') {
    const account = await zernio.accounts.getAccount({ path: { accountId: id }, query: { include: 'profile' } });
    if (account.platform !== 'linkedin' && account.platform !== 'twitter') return new Response(null, { status: 200 });

    // Upsert Account
    await ctx.runMutation(internal.accounts.internalUpsert, {
      zernioId: account.id,
      platform: account.platform,
      name: account.displayName || account.username,
      username: account.username,
      avatar: account.profilePicture ?? '',
      owner: account.profile?.externalId ?? ''
    });
  } else if (event.type === 'account.disconnected') {
    // Disconnect Account
    await ctx.runMutation(internal.accounts.internalDisconnect, { zernioId: id });
  }

  // Post Events
  if (event.type === 'post.published' || event.type === 'post.partial' || event.type === 'post.failed') {
    const post = await zernio.posts.getPost({ path: { postId: id } });
    if (!post.externalId) return new Response(null, { status: 200 }); // Not From the App

    // Finish Post
    await ctx.runMutation(internal.posts.internalFinish, {
      id: post.externalId,
      results: post.platforms.map(({ accountId, status, platformPostUrl, error }) => ({
        zernioId: accountId,
        published: status === 'published',
        url: platformPostUrl ?? undefined,
        error: error?.message
      }))
    });
  }

  // Return Success
  return new Response(null, { status: 200 });
});
