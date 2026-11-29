import {leadContext} from '@/lib/cf';
import {telegramWebhook} from '@/lib/leads.mjs';

export async function POST(request: Request) {
  const {env} = await leadContext();
  return telegramWebhook(request, env);
}
