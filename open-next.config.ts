import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import doQueue from '@opennextjs/cloudflare/overrides/queue/do-queue';
import doShardedTagCache from '@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache';

/**
 * ISR on Workers (https://opennext.js.org/cloudflare/caching):
 * - rendered pages are stored in R2,
 * - revalidateTag() (called by the API after product and content changes) is tracked by a
 *   Durable Object tag cache, so no database has to be created,
 * - stale pages are regenerated in the background through a Durable Object queue.
 */
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  tagCache: doShardedTagCache({ baseShardSize: 12 }),
  queue: doQueue,
  enableCacheInterception: true,
});
