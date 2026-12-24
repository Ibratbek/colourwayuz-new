/* Colour Way — измерение обращений: атрибуция, согласие, события dataLayer, отправка заявки.
   Настройки в CW_CONFIG. Ничего из персональных данных (имя, телефон, текст, файлы) не попадает в события dataLayer;
   для enhanced conversions передаётся только SHA-256 хэш телефона и только при согласии ad_user_data. */
window.CW_CONFIG = Object.assign({
  gtmId: '',                 // 'GTM-XXXXXXX' — указать перед запуском
  metaPixelId: '2938191806380035', // Meta Pixel «NEW PIXEL» (colourway_uzb); '' — выключить
  leadEndpoint: '/api/leads/',// сервер должен вернуть {ok:true, lead_id}
  feedbackEndpoint: '/api/feedback/', // жалобы и предложения; сервер должен вернуть {ok:true, id}. Это не заявка и не конверсия
  orderEndpoint: '/api/custom-orders/', // конструктор заказа; сервер должен вернуть {ok:true, id}
  demo: false,               // true — прототип: сервер имитируется, заявка никуда не уходит
  consentDefault: 'denied',  // 'denied' — до согласия; 'granted' — если юрист разрешит режим уведомления
  attributionDays: 90,
  maxFileMB: 15,
  languages: ['ru']          // переключатель появится, когда здесь будет больше одного языка
}, window.CW_CONFIG || {});

window.CW = (() => {
  const C = window.CW_CONFIG;
  const dl = window.dataLayer = window.dataLayer || [];
  function gtag(){ dl.push(arguments); }
  const store = {
    get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(_) { return null; } },
    set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(_) {} },
    sget(k){ try { return JSON.parse(sessionStorage.getItem(k)); } catch(_) { return null; } },
    sset(k,v){ try { sessionStorage.setItem(k, JSON.stringify(v)); } catch(_) {} }
  };
  const listeners = [];
  function push(obj){ dl.push(obj); listeners.forEach(f => { try { f(obj); } catch(_) {} }); }

  /* ---------- Согласие (Consent Mode v2) ---------- */
  const consent = store.get('cw_consent');
  const d = C.consentDefault;
  gtag('consent','default',{ ad_storage:d, analytics_storage:d, ad_user_data:d, ad_personalization:d, wait_for_update:500 });
  if (consent) gtag('consent','update', consentState(consent.v));
  function consentState(v){ const g = v === 'all' ? 'granted' : 'denied'; return { ad_storage:g, analytics_storage:g, ad_user_data:g, ad_personalization:g }; }
  function setConsent(v){ store.set('cw_consent',{v, t:Date.now()}); gtag('consent','update', consentState(v)); meta('consent', v === 'all' ? 'grant' : 'revoke'); push({event:'consent_update', consent:v}); }
  function hasAdsConsent(){ const c = store.get('cw_consent'); return c ? c.v === 'all' : d === 'granted'; }

  /* ---------- Meta Pixel ---------- */
  if (/^\d{5,20}$/.test(C.metaPixelId)) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    if (consent && consent.v !== 'all') fbq('consent','revoke'); // посетитель выбрал «Только необходимые»
    fbq('init', C.metaPixelId);
    fbq('track','PageView');
  }
  function meta(...args){ if (window.fbq) window.fbq(...args); }

  /* ---------- GTM ---------- */
  if (C.gtmId && /^GTM-[A-Z0-9]+$/.test(C.gtmId)) {
    push({'gtm.start': Date.now(), event:'gtm.js'});
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + C.gtmId;
    document.head.appendChild(s);
  }

  /* ---------- Атрибуция: UTM и идентификаторы клика ---------- */
  const KEYS = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id','gclid','gbraid','wbraid','gad_source','gad_campaignid','fbclid','yclid'];
  function captureAttribution(params, landing){
    const p = params || new URLSearchParams(location.search);
    const hit = {};
    KEYS.forEach(k => { const v = p.get(k); if (v) hit[k] = String(v).slice(0,256); });
    const now = Date.now(), ttl = C.attributionDays * 864e5;
    if (!store.sget('cw_entry')) store.sset('cw_entry', { page: landing || (location.pathname + location.hash), ts: now, referrer: document.referrer || '' });
    if (Object.keys(hit).length) {
      const rec = Object.assign(hit, { landing_page: landing || (location.pathname + location.hash), referrer: document.referrer || '', ts: now });
      store.set('cw_attr_last', rec);
      const first = store.get('cw_attr_first');
      if (!first || now - first.ts > ttl) store.set('cw_attr_first', rec);
    }
  }
  function attribution(){
    const ttl = C.attributionDays * 864e5, now = Date.now();
    const fresh = r => r && now - r.ts < ttl ? r : null;
    return { last: fresh(store.get('cw_attr_last')), first: fresh(store.get('cw_attr_first')), entry: store.sget('cw_entry') };
  }
  captureAttribution();

  /* ---------- Хэш телефона для enhanced conversions ---------- */
  function normPhone(raw){
    let d = String(raw).replace(/\D/g,'');
    if (d.length === 9) d = '998' + d;
    return d.length >= 11 ? '+' + d : '';
  }
  async function sha256(s){
    if (!window.crypto || !crypto.subtle) return '';
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join('');
  }

  /* ---------- Клики по телефону и Telegram (не заявки) ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href') || '', where = a.dataset.loc || (a.closest('[data-loc]') || {}).dataset?.loc || 'page';
    if (h.startsWith('tel:')) { push({event:'click_phone', link_location:where}); meta('track','Contact'); gtag('event','conversion',{send_to:'AW-11559160845/b1IMCIOaiMMdEI2Y64cr'}); }
    else if (/^https?:\/\/t\.me\//.test(h)) { push({event:'click_telegram', link_location:where}); meta('track','Contact'); gtag('event','conversion',{send_to:'AW-11559160845/1CC7CJCWmccdEI2Y64cr'}); }
    else if (/yandex\.[a-z]+\/maps|google\.[a-z.]+\/maps/.test(h)) push({event:'click_map', link_location:where});
  });

  /* ---------- Отправка заявки ---------- */
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2,10));
  let demoMode = 'ok';
  async function sendLead(fd){
    if (C.demo) {
      await new Promise(r => setTimeout(r, demoMode === 'slow' ? 4000 : 900));
      if (demoMode === 'error') return { ok:false, error:'server' };
      if (demoMode === 'offline') throw new TypeError('network');
      return { ok:true, lead_id: fd.get('lead_id'), demo:true };
    }
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 30000);
    try {
      const r = await fetch(C.leadEndpoint, { method:'POST', body:fd, credentials:'same-origin', signal:ctrl.signal });
      const j = await r.json().catch(() => ({}));
      return r.ok && j.ok && j.lead_id === fd.get('lead_id') ? j : { ok:false, error: r.status === 429 ? 'rate' : 'server' };
    } finally { clearTimeout(t); }
  }
  async function leadConfirmed({lead_id, service, form_id, phone, value, currency}){
    const done = store.get('cw_tracked') || [];
    if (done.includes(lead_id)) return false;               // защита от повторного учёта
    store.set('cw_tracked', done.concat(lead_id).slice(-50));
    const ev = { event:'generate_lead', lead_id, service, form_id, page_type: document.body.dataset.page || 'home' };
    if (value > 0) { ev.value = Math.round(value); ev.currency = currency || 'UZS'; } // предварительная сумма заказа из конструктора, без персональных данных
    if (hasAdsConsent() && phone) { const h = await sha256(normPhone(phone)); if (h) ev.user_data = { sha256_phone_number: h }; }
    push(ev);
    meta('track','Lead', ev.value ? { value: ev.value, currency: ev.currency } : {}, { eventID: lead_id });
    gtag('event','conversion',{send_to:'AW-11559160845/dDjbCLmP_L8bEI2Y64cr', transaction_id: lead_id});
    return true;
  }

  return { push, gtag, setConsent, hasAdsConsent, captureAttribution, attribution, sendLead, leadConfirmed, uuid, normPhone,
    onPush(f){ listeners.push(f); }, setDemo(m){ demoMode = m; }, get demoMode(){ return demoMode; }, store };
})();
