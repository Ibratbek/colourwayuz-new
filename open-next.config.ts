import {defineCloudflareConfig} from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

// Все страницы сайта собираются заранее (SSG) и отдаются из статических файлов Worker — без KV и R2.
export default {
  ...defineCloudflareConfig({
    incrementalCache: staticAssetsIncrementalCache,
    enableCacheInterception: true
  }),
  // `npm run build` запускает сборку OpenNext (её ждёт Cloudflare Workers Builds и `wrangler deploy`),
  // а сам Next.js собирается этой командой — иначе `npm run build` вызывал бы сам себя.
  buildCommand: 'npm run build:next'
};
