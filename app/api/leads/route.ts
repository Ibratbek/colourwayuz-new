import {leadContext} from '@/lib/cf';
import {submitLead} from '@/lib/leads.mjs';

export async function POST(request: Request) {
  const {env, ctx} = await leadContext();
  return submitLead(request, env, ctx);
}
