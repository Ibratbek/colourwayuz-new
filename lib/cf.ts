import {getCloudflareContext} from '@opennextjs/cloudflare';

export type LeadEnv = {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  TELEGRAM_FEEDBACK_CHAT_ID?: string;
  TELEGRAM_WEBHOOK_SECRET?: string;
  CRMLINE_FORM_SLUG?: string;
  LEADS_KV?: unknown;
};

type Ctx = {waitUntil(p: Promise<unknown>): void};

/** Секреты и KV из Cloudflare; при `next dev`/`next start` вне Cloudflare — из process.env. */
export async function leadContext(): Promise<{env: LeadEnv; ctx?: Ctx}> {
  try {
    const {env, ctx} = await getCloudflareContext({async: true});
    // при `next start` вне Cloudflare секретов в env нет — берём их из переменных окружения
    return {env: {...(process.env as LeadEnv), ...(env as unknown as LeadEnv)}, ctx: ctx as unknown as Ctx};
  } catch {
    return {env: process.env as LeadEnv};
  }
}
