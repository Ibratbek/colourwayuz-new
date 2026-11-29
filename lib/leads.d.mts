import type {LeadEnv} from './cf';

type Ctx = {waitUntil(p: Promise<unknown>): void} | undefined;
export function json(data: unknown, status?: number): Response;
export function configured(env: LeadEnv): boolean;
export function submitLead(request: Request, env: LeadEnv, ctx?: Ctx): Promise<Response>;
export function submitCustomOrder(request: Request, env: LeadEnv, ctx?: Ctx): Promise<Response>;
export function submitFeedback(request: Request, env: LeadEnv): Promise<Response>;
export function telegramWebhook(request: Request, env: LeadEnv): Promise<Response>;
