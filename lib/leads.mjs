// Colour Way Design — приём заявок и отправка в Telegram (общий код для API-маршрутов Next.js).
// Перенесено из new/server/worker.mjs; заявки и заказы дополнительно уходят в crmline, как на старом сайте.
// Секреты задаются только в настройках Worker: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, (необяз.) TELEGRAM_WEBHOOK_SECRET.
// Необязательная привязка KV «LEADS_KV» — общий для всех копий Worker антиспам и защита от повторов.
const SERVICE_LABELS = {vyveski:'Вывески и буквы', mebel:'Мебель', kryshnye:'Крышные конструкции', stely:'Стелы и пилоны', stendy:'Стенды',
  posm:'POSM', oform:'Оформление под ключ', pechat:'Широкоформатная печать', uf:'УФ-печать и сувениры', poligrafiya:'Полиграфия', tablichki:'Таблички и навигация', other:'Другое', order:'Конструктор'};
const recentSubmissions = new Map();
const recentIPs = new Map();
const FILE_EXT = /\.(jpe?g|png|webp|heic|pdf|ai|cdr|eps|svg|zip|rar)$/i;
const MAX_FILE = 15 * 1048576, MAX_FILES = 5;
const ORDER_PRODUCTS = {
  banner: 'Печать баннера',
  banner_frame: 'Баннер с рейкой / каркасом',
  sign: 'Табличка',
  badge: 'Бейджик',
  custom: 'Индивидуальный проект'
};
const SIGN_SIZES = new Set(['30x12', '30x15']);
const LEGACY_SIGN_TYPES = new Set(['sign_dual', 'sign_acrylic']);
const ORDER_ESTIMATE_RATES = {banner: 40000, banner_frame: 80000, sign: 50000, badge: 40000};
const orderDimensionFormat = new Intl.NumberFormat('ru-RU', {useGrouping: false, maximumFractionDigits: 2});

/* ---------- дублирование заявки в CRM, как на старом сайте: crmline ----------
   Выполняется в фоне и не влияет на ответ сайту: Telegram остаётся основным каналом.
   Адрес формы — как в old/src/utils/crmline.ts. Переопределяется переменной CRMLINE_FORM_SLUG; "" выключает отправку. */
const CRMLINE_URL = 'https://server.crmline.uz/api/lead-forms/p/';
const CRMLINE_FORM_SLUG = 'colourway-sayt-uchun-forma-45jw7';
async function postCrm(label, url, body) {
  try {
    const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body), signal: AbortSignal.timeout(15000)});
    const text = await r.text();
    let j = {}; try { j = JSON.parse(text); } catch (_) {}
    if (!r.ok || j.error || j.success === false) console.warn(`[crm] ${label}: ошибка ${r.status} ${text.slice(0, 200)}`);
    else console.log(`[crm] ${label}: отправлено`);
  } catch (e) { console.warn(`[crm] ${label}: нет ответа (${e?.name || e})`); }
}
async function forwardToCrm(env, {name, phone, message}) {
  const slug = env.CRMLINE_FORM_SLUG ?? CRMLINE_FORM_SLUG;
  if (slug) await postCrm('crmline', `${CRMLINE_URL}${encodeURIComponent(slug)}/submit`,
    {name, phone, answers: message ? {Xabar: message} : {}, source: 'colourway-uz'});
}
function crmInBackground(ctx, env, lead) {
  const task = forwardToCrm(env, lead).catch(() => {});
  if (ctx?.waitUntil) ctx.waitUntil(task);
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'}
  });
}

function clean(value, limit) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, limit)
    : '';
}

function validContact(value) {
  if (/^@[a-zA-Z0-9_]{5,32}$/.test(value)) return true;
  const digits = value.replace(/\D/g, '');
  return /^[+\d()\s.-]+$/.test(value) && digits.length >= 9 && digits.length <= 15;
}

export function configured(env) {
  return Boolean(env.TELEGRAM_BOT_TOKEN && /^-?\d+$/.test(env.TELEGRAM_CHAT_ID || ''));
}

async function telegram(env, method, payload) {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(9000)
  });
  if (!response.ok) return false;
  const body = await response.json();
  return body.ok === true;
}

async function telegramPhoto(env, caption, id, photo, replyMarkup) {
  const form = new FormData();
  form.set('chat_id', env.TELEGRAM_CHAT_ID);
  form.set('caption', caption);
  if (replyMarkup) form.set('reply_markup', JSON.stringify(replyMarkup));
  const ext = photo.type === 'image/png' ? 'png' : photo.type === 'image/webp' ? 'webp' : 'jpg';
  const method = photo.type === 'image/webp' ? 'sendDocument' : 'sendPhoto';
  form.set(method === 'sendDocument' ? 'document' : 'photo', photo, `colourway-order-${id.slice(0, 8)}.${ext}`);
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST', body: form, signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) return false;
  return (await response.json()).ok === true;
}

function normalizeOrderItems(value) {
  if (!Array.isArray(value) || value.length > 5) return null;
  const items = [];
  for (const raw of value) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const type = LEGACY_SIGN_TYPES.has(raw.type) ? 'sign' : raw.type;
    if (typeof type !== 'string' || !Object.hasOwn(ORDER_PRODUCTS, type)) return null;
    const quantity = Number(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) return null;
    let detail = '';
    let estimate = ORDER_ESTIMATE_RATES[type] ?? 0;
    if (type === 'custom') {
      if (typeof raw.title !== 'string' || raw.title.length > 120) return null;
      detail = clean(raw.title, 120);
      if (detail.length < 2) return null;
    } else if (type === 'banner' || type === 'banner_frame') {
      const unit = raw.unit === undefined ? 'm' : raw.unit;
      if (unit !== 'm' && unit !== 'cm') return null;
      if (![raw.width, raw.height].every(value => typeof value === 'number' || typeof value === 'string')) return null;
      const width = Number(raw.width);
      const height = Number(raw.height);
      const scale = unit === 'm' ? 100 : 1;
      if (![width * scale, height * scale].every(cm => {
        const rounded = Math.round(cm);
        return rounded >= 10 && rounded <= 2000 && Math.abs(cm - rounded) < 1e-8;
      })) return null;
      detail = `${orderDimensionFormat.format(width)} × ${orderDimensionFormat.format(height)} ${unit === 'm' ? 'м' : 'см'}`;
      const area = Math.round(width * scale) * Math.round(height * scale) / 10000;
      estimate = Math.round(area * estimate);
    } else if (type === 'sign') {
      if (!SIGN_SIZES.has(raw.size)) return null;
      detail = `${raw.size.replace('x', '×')} см`;
    }
    items.push({type, label: ORDER_PRODUCTS[type], quantity, detail, estimate: estimate * quantity});
  }
  return items;
}

async function validPhoto(file) {
  if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size < 1 || file.size > 5_000_000) return false;
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.type === 'image/png') return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  return String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
}

export async function submitCustomOrder(request, env, ctx) {
  if (!configured(env)) return json({ok: false, code: 'not_configured'}, 503);
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ok: false, code: 'origin'}, 403);
  if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data')) return json({ok: false, code: 'type'}, 415);
  if (Number(request.headers.get('Content-Length') || 0) > 10_500_000) return json({ok: false, code: 'too_large'}, 413);
  let form;
  try { form = await request.formData(); } catch (_) { return json({ok: false, code: 'invalid'}, 400); }
  if (form.get('website')) return json({ok: true, id: null});
  const id = clean(form.get('id'), 36);
  const name = clean(form.get('name'), 80);
  const contact = clean(form.get('contact'), 80);
  const note = clean(form.get('note'), 300);
  const language = ['ru','uz','en'].includes(form.get('language')) ? form.get('language') : 'ru';
  const itemsField = String(form.get('items') ?? '[]');
  let rawItems;
  try { rawItems = JSON.parse(itemsField); } catch (_) { return json({ok: false, code: 'validation'}, 400); }
  const items = normalizeOrderItems(rawItems);
  const photo = form.get('photo');
  const design = form.get('design');
  if (!/^[0-9a-f-]{36}$/i.test(id) || name.length < 2 || !validContact(contact) || !items ||
      String(form.get('name') || '').length > 80 || String(form.get('contact') || '').length > 80 ||
      String(form.get('note') || '').length > 300 || itemsField.length > 3000 ||
      (photo && !await validPhoto(photo)) || (design && !await validPhoto(design))) return json({ok: false, code: 'validation'}, 400);
  if (await seen(env, id)) return json({ok: true, id, duplicate: true});
  if (!await allow(env, request)) return json({ok: false, code: 'rate_limit'}, 429);
  const now = Date.now();
  const total = items.reduce((sum, item) => sum + item.estimate, 0);
  const prefix = items.some(item => item.type === 'sign') ? 'от ' : '';
  const estimate = total ? `${prefix}${total.toLocaleString('ru-RU')} сум` : 'по согласованию';
  const customNote = total && items.some(item => item.type === 'custom') ? ' + индивидуальный проект по согласованию' : '';
  const hasItems = items.length > 0;
  const title = hasItems ? 'Новый заказ' : 'Новая заявка';
  const lines = [`${title} ColourWay · ${id.slice(0, 8).toUpperCase()}`, `Имя: ${name}`, `Контакт: ${contact}`,
    ...items.map((item, index) => `${index + 1}. ${item.label}${item.detail ? ` (${item.detail})` : ''} × ${item.quantity}`),
    hasItems ? `Предварительная стоимость: ${estimate}${customNote}` : 'Изделия не выбраны',
    design ? 'Макет клиента: приложен' : null, note ? `Пожелания: ${note}` : null,
    hasItems ? 'Материалы и стоимость: согласовать с клиентом' : null,
    `Язык сайта: ${language.toUpperCase()}`, 'Статус: Новая'].filter(Boolean);
  const caption = lines.join('\n');
  if (caption.length > 1024) return json({ok: false, code: 'validation'}, 400);
  const replyMarkup = env.TELEGRAM_WEBHOOK_SECRET ? {inline_keyboard: [[
    {text: 'Взять в работу', callback_data: `cw:${id}:working`},
    {text: 'Закрыть', callback_data: `cw:${id}:closed`}
  ]]} : null;
  try {
    const delivered = design || photo
      ? await telegramPhoto(env, caption, id, design || photo, replyMarkup)
      : await telegram(env, 'sendMessage', {chat_id: env.TELEGRAM_CHAT_ID, text: caption, disable_web_page_preview: true, ...(replyMarkup ? {reply_markup: replyMarkup} : {})});
    if (!delivered) return json({ok: false, code: 'delivery_failed'}, 502);
  } catch (_) { return json({ok: false, code: 'delivery_failed'}, 502); }
  await remember(env, id);
  crmInBackground(ctx, env, {name, phone: contact, message: lines.slice(3).join('\n')});
  if (design && photo) {
    try {
      const photoSent = await telegramPhoto(env, `Исходное фото к заказу ${id.slice(0, 8).toUpperCase()}`, id, photo, null);
      return json({ok: true, id, total, photoSent});
    } catch (_) { return json({ok: true, id, total, photoSent: false}); }
  }
  return json({ok: true, id, total, photoSent: true});
}


/* ---------- антиспам и повторы: KV, если привязан, иначе память одной копии Worker ---------- */
async function seen(env, id) {
  if (recentSubmissions.has(id)) return true;
  return Boolean(env.LEADS_KV && await env.LEADS_KV.get('id:' + id));
}
async function remember(env, id) {
  recentSubmissions.set(id, Date.now()); if (recentSubmissions.size > 1000) recentSubmissions.clear();
  if (env.LEADS_KV) await env.LEADS_KV.put('id:' + id, '1', {expirationTtl: 7 * 86400});
}
async function allow(env, request) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown', now = Date.now(), win = 10 * 60 * 1000;
  if (env.LEADS_KV) {
    const key = 'ip:' + ip, hits = (JSON.parse(await env.LEADS_KV.get(key) || '[]')).filter(t => now - t < win);
    if (hits.length >= 5) return false;
    hits.push(now); await env.LEADS_KV.put(key, JSON.stringify(hits), {expirationTtl: 900}); return true;
  }
  const hits = (recentIPs.get(ip) || []).filter(t => now - t < win);
  if (hits.length >= 5) return false;
  hits.push(now); recentIPs.set(ip, hits); if (recentIPs.size > 1000) recentIPs.clear(); return true;
}
function parseJSON(value, limit) {
  const raw = String(value ?? ''); if (!raw || raw.length > limit) return {};
  try { const v = JSON.parse(raw); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (_) { return {}; }
}

/* ---------- заявка с сайта: multipart/form-data из формы (app.js) ---------- */
export async function submitLead(request, env, ctx) {
  if (!configured(env)) return json({ok: false, code: 'not_configured'}, 503);
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ok: false, code: 'origin'}, 403);
  if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data')) return json({ok: false, code: 'type'}, 415);
  if (Number(request.headers.get('Content-Length') || 0) > MAX_FILES * MAX_FILE + 200_000) return json({ok: false, code: 'too_large'}, 413);
  let form;
  try { form = await request.formData(); } catch (_) { return json({ok: false, code: 'invalid'}, 400); }
  const id = clean(form.get('lead_id'), 36);
  if (form.get('website')) return json({ok: true, lead_id: null}); // скрытое поле заполнил бот: ничего не отправляем, и конверсия на сайте не засчитается
  const name = clean(form.get('name'), 80);
  const phone = clean(form.get('phone'), 40);
  const pref = form.get('contact_pref') === 'telegram' ? 'Telegram' : 'Звонок';
  const service = clean(form.get('service'), 40);
  const message = clean(form.get('message'), 2000);
  const ref = clean(form.get('reference_project'), 80);
  const lang = ['ru', 'uz', 'en'].includes(form.get('lang')) ? form.get('lang') : 'ru';
  const brief = parseJSON(form.get('brief'), 3000);
  const last = parseJSON(form.get('attribution_last'), 3000);
  const files = form.getAll('files').filter(f => typeof f === 'object' && f && f.size > 0);
  if (!/^[0-9a-f-]{36}$/i.test(id) && !/^L[0-9a-z]{8,24}$/i.test(id)) return json({ok: false, code: 'validation'}, 400);
  if (name.length < 2 || !validContact(phone) || !Object.hasOwn(SERVICE_LABELS, service) || files.length > MAX_FILES ||
      files.some(f => f.size > MAX_FILE || !FILE_EXT.test(f.name || ''))) return json({ok: false, code: 'validation'}, 400);
  if (await seen(env, id)) return json({ok: true, lead_id: id, duplicate: true});
  if (!await allow(env, request)) return json({ok: false, code: 'rate_limit'}, 429);

  const date = new Intl.DateTimeFormat('ru-RU', {timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'}).format(new Date());
  const src = [clean(last.utm_source, 60), clean(last.utm_medium, 60), clean(last.utm_campaign, 100)].filter(Boolean).join(' / ');
  const ads = last.gclid || last.gbraid || last.wbraid ? 'да (Google Ads)' : '';
  const briefLines = Object.entries(brief).slice(0, 12).map(([k, v]) => `• ${clean(k, 40)}: ${clean(String(v), 200)}`);
  const text = [
    `Новая заявка ColourWay · ${id.slice(0, 8).toUpperCase()}`,
    `Имя: ${name}`, `Телефон: ${phone}`, `Связаться: ${pref}`,
    `Услуга: ${SERVICE_LABELS[service]}`,
    message ? `Задача: ${message}` : null,
    briefLines.length ? 'Бриф:\n' + briefLines.join('\n') : null,
    ref ? `Похожая работа: ${ref}` : null,
    files.length ? `Файлы: ${files.length} (ниже)` : null,
    src ? `Источник: ${src}` : null, ads ? `Клик по рекламе: ${ads}` : null,
    `Страница: ${clean(form.get('page'), 200) || '/'}`,
    `Язык сайта: ${lang.toUpperCase()}`, `Время: ${date} (Ташкент)`, 'Статус: Новая'
  ].filter(Boolean).join('\n').slice(0, 4000);
  const payload = {chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true};
  if (env.TELEGRAM_WEBHOOK_SECRET) payload.reply_markup = {inline_keyboard: [[
    {text: 'Взять в работу', callback_data: `cw:${id}:working`}, {text: 'Закрыть', callback_data: `cw:${id}:closed`}]]};
  try {
    if (!await telegram(env, 'sendMessage', payload)) return json({ok: false, code: 'delivery_failed'}, 502);
  } catch (_) { return json({ok: false, code: 'delivery_failed'}, 502); }
  await remember(env, id); // заявка доставлена — только теперь сайт засчитает конверсию
  crmInBackground(ctx, env, {name, phone, message: [`Услуга: ${SERVICE_LABELS[service]}`, message].filter(Boolean).join('\n')});
  let filesSent = 0;
  for (const file of files) {
    try {
      const fd = new FormData(); fd.set('chat_id', env.TELEGRAM_CHAT_ID); fd.set('caption', `Файл к заявке ${id.slice(0, 8).toUpperCase()}`);
      fd.set('document', file, clean(file.name, 120) || 'file');
      const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendDocument`, {method: 'POST', body: fd, signal: AbortSignal.timeout(30000)});
      if (r.ok && (await r.json()).ok) filesSent++;
    } catch (_) { /* заявка уже доставлена; файлы — дополнительно */ }
  }
  return json({ok: true, lead_id: id, files: files.length, filesSent});
}

/* ---------- жалобы и предложения: POST /api/feedback (multipart) ----------
   Уходят в TELEGRAM_FEEDBACK_CHAT_ID, если он задан (например, чат руководства), иначе в общий чат заявок. */
export async function submitFeedback(request, env) {
  if (!configured(env)) return json({ok: false, code: 'not_configured'}, 503);
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ok: false, code: 'origin'}, 403);
  if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data')) return json({ok: false, code: 'type'}, 415);
  if (Number(request.headers.get('Content-Length') || 0) > 3 * 10 * 1048576 + 100_000) return json({ok: false, code: 'too_large'}, 413);
  let form;
  try { form = await request.formData(); } catch (_) { return json({ok: false, code: 'invalid'}, 400); }
  const id = clean(form.get('id'), 36);
  if (form.get('website')) return json({ok: true, id: null});
  const type = form.get('type') === 'suggestion' ? 'suggestion' : form.get('type') === 'complaint' ? 'complaint' : '';
  const message = clean(form.get('message'), 2000);
  const orderRef = clean(form.get('order_ref'), 120);
  const name = clean(form.get('name'), 80);
  const contact = clean(form.get('contact'), 80);
  const lang = ['ru', 'uz', 'en'].includes(form.get('lang')) ? form.get('lang') : 'ru';
  const files = form.getAll('files').filter(f => typeof f === 'object' && f && f.size > 0);
  if ((!/^[0-9a-f-]{36}$/i.test(id) && !/^L[0-9a-z]{8,24}$/i.test(id)) || !type || message.length < 10 ||
      (contact && !validContact(contact)) || files.length > 3 ||
      files.some(f => f.size > 10 * 1048576 || !/\.(jpe?g|png|webp|heic|pdf)$/i.test(f.name || ''))) return json({ok: false, code: 'validation'}, 400);
  if (await seen(env, id)) return json({ok: true, id, duplicate: true});
  if (!await allow(env, request)) return json({ok: false, code: 'rate_limit'}, 429);
  const chat = /^-?\d+$/.test(env.TELEGRAM_FEEDBACK_CHAT_ID || '') ? env.TELEGRAM_FEEDBACK_CHAT_ID : env.TELEGRAM_CHAT_ID;
  const date = new Intl.DateTimeFormat('ru-RU', {timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'}).format(new Date());
  const ref = id.slice(0, 8).toUpperCase();
  const text = [
    `${type === 'complaint' ? '⚠️ Жалоба' : '💡 Предложение'} с сайта · ${ref}`,
    `Текст: ${message}`,
    orderRef ? `Заказ / объект: ${orderRef}` : null,
    name ? `Имя: ${name}` : null,
    contact ? `Контакт для ответа: ${contact}` : 'Контакт не оставлен (анонимно)',
    files.length ? `Файлы: ${files.length} (ниже)` : null,
    `Язык сайта: ${lang.toUpperCase()}`, `Время: ${date} (Ташкент)`
  ].filter(Boolean).join('\n').slice(0, 4000);
  try {
    if (!await telegram(env, 'sendMessage', {chat_id: chat, text, disable_web_page_preview: true})) return json({ok: false, code: 'delivery_failed'}, 502);
  } catch (_) { return json({ok: false, code: 'delivery_failed'}, 502); }
  await remember(env, id);
  for (const file of files) {
    try {
      const fd = new FormData(); fd.set('chat_id', chat); fd.set('caption', `Файл к обращению ${ref}`); fd.set('document', file, clean(file.name, 120) || 'file');
      await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendDocument`, {method: 'POST', body: fd, signal: AbortSignal.timeout(30000)});
    } catch (_) { /* обращение уже доставлено */ }
  }
  return json({ok: true, id});
}

export async function telegramWebhook(request, env) {
  if (!env.TELEGRAM_WEBHOOK_SECRET || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.TELEGRAM_WEBHOOK_SECRET) {
    return json({ok: false}, 403);
  }
  let update;
  try { update = await request.json(); } catch (_) { return json({ok: false}, 400); }
  const callback = update.callback_query;
  if (!callback) return json({ok: true});
  const message = callback.message;
  if (String(message?.chat?.id) !== String(env.TELEGRAM_CHAT_ID)) return json({ok: true});
  const match = /^cw:([0-9a-f-]{36}):(working|closed)$/i.exec(callback.data || '');
  if (!match) return json({ok: true});
  const status = match[2] === 'working' ? 'В работе' : 'Закрыта';
  const isPhoto = Boolean(message.photo?.length || message.document);
  const text = String(message.text || message.caption || '').replace(/\nСтатус: .*$/s, '') + `\nСтатус: ${status}`;
  try {
    await telegram(env, isPhoto ? 'editMessageCaption' : 'editMessageText', {
      chat_id: message.chat.id, message_id: message.message_id, [isPhoto ? 'caption' : 'text']: text,
      reply_markup: {inline_keyboard: [[
        {text: 'Взять в работу', callback_data: `cw:${match[1]}:working`},
        {text: 'Закрыть', callback_data: `cw:${match[1]}:closed`}
      ]]}
    });
    await telegram(env, 'answerCallbackQuery', {callback_query_id: callback.id, text: status});
  } catch (_) { /* Telegram will retry the webhook. */ }
  return json({ok: true});
}
