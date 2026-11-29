import {leadContext} from '@/lib/cf';
import {submitFeedback} from '@/lib/leads.mjs';

export async function POST(request: Request) {
  const {env} = await leadContext();
  return submitFeedback(request, env);
}
