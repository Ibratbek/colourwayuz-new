import {leadContext} from '@/lib/cf';
import {configured, json} from '@/lib/leads.mjs';

export const dynamic = 'force-dynamic';
export async function GET() {
  const {env} = await leadContext();
  return json({enabled: configured(env)});
}
