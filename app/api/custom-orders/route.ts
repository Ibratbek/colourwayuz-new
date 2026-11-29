import {leadContext} from '@/lib/cf';
import {submitCustomOrder} from '@/lib/leads.mjs';

export async function POST(request: Request) {
  const {env, ctx} = await leadContext();
  return submitCustomOrder(request, env, ctx);
}
