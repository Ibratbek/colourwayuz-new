{
const B = window.CW_BASE, L = window.CW_L, U = L.ui, C = window.CW_CONFIG, T = window.CW;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const get = k => k.split('.').reduce((o, p) => o?.[p], U);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
const ico = (id, w = 18) => `<svg width="${w}" height="${w}" aria-hidden="true"><use href="#${id}"/></svg>`;
const S = Object.fromEntries(B.services.map(s => [s.id, { ...s, ...L.services[s.id] }]));
const SVCS = B.services.map(s => S[s.id]);
const HOME = window.CW_HOME || '/';
const LANG_RE = /^\/(uz|en)(?=\/|$)/;
const PAGE_PATHS = { '/raboty/':'raboty', '/o-nas/':'o-nas', '/zakaz/':'zakaz', '/zhaloby/':'zhaloby', '/privacy/':'privacy' };
const PATH_KEY = (() => { const p = (location.pathname.replace(LANG_RE, '') || '/').replace(/\/?$/, '/'); const s = B.services.find(x => x.path === p); return s ? s.route : PAGE_PATHS[p] || ''; })();
$$('a[href="/"]').forEach(a => a.setAttribute('href', HOME));

/* ---------- статичные тексты ---------- */
$$('[data-t]').forEach(el => { const v = get(el.dataset.t); if (v != null) el.textContent = v; });
$$('[data-h]').forEach(el => { const v = get(el.dataset.h); if (v != null) el.innerHTML = v; });
$$('[data-a]').forEach(el => { el.textContent = L.about[el.dataset.a]; });
$$('[data-fbt]').forEach(el => { el.textContent = L.fb[el.dataset.fbt]; });
$$('[data-o]').forEach(el => { const v = L.order?.[el.dataset.o]; if (v != null) el.innerHTML = v; });
// заголовок и описание страницы меняются вместе с разделом (и для соцсетей тоже)
function meta(t, d){ document.title = t; d = String(d || U.desc).replace(/<[^>]+>/g, '');
  for (const [sel, v] of [['meta[name=description]', d], ['meta[property="og:title"]', t], ['meta[property="og:description"]', d]]) $(sel)?.setAttribute('content', v); }
meta(U.title, U.desc);
$('#heroImg').alt = U.heroAlt; $('#ribTxt').textContent = U.ribbon.repeat(6);
$('#menuBtn').setAttribute('aria-label', U.menu); $$('.logo').forEach(a => a.setAttribute('aria-label', 'Colour Way Design — ' + U.home));
$('#privTxt').innerHTML = U.privacy;
$('#dim1').textContent = U.dims[0]; $('#dim2').textContent = U.dims[1]; $('#stage').setAttribute('aria-label', U.procAria);
$('#stats').innerHTML = U.stats.map(([b, t]) => `<div class="stat"><b${/^[\d\s ,.]+\+$/.test(b) ? ` data-count="${b.replace(/\D/g, '')}"` : ''}>${esc(b)}</b><span>${esc(t)}</span></div>`).join('');
$('#furnList').innerHTML = U.furnList.map(x => `<li>${esc(x)}</li>`).join('');
// языки: показываем только доступные переводы
const langHTML = B.langs.map(([c, n]) => `<button type="button" data-lang="${c}" aria-current="${c === L.lang}" lang="${c}">${n}</button>`).join('');
$('#lang').innerHTML = langHTML; $('#langM').innerHTML = langHTML;
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b || b.dataset.lang === L.lang) return;
  try { localStorage.setItem('cw_lang', b.dataset.lang); } catch(_) {}
  T.push({event:'language_switch', language:b.dataset.lang});
  // ?lang= в адресе важнее сохранённого выбора, поэтому меняем и его — иначе язык не переключится
  const u = new URL(location.href); u.searchParams.delete('lang'); u.pathname = (b.dataset.lang === 'ru' ? '' : '/' + b.dataset.lang) + (u.pathname.replace(LANG_RE, '') || '/'); location.assign(u.href); });


/* ---------- фирменные иллюстрации для направлений без фото ---------- */
const Y = 'stroke="#fab900" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const ART = {
  roof:`<svg viewBox="0 0 400 300" aria-hidden="true"><g ${Y}><path d="M80 300V170h240v130M80 170h240"/><path d="M110 195h30v25h-30zM170 195h30v25h-30zM230 195h30v25h-30zM110 240h30v25h-30zM170 240h30v25h-30zM230 240h30v25h-30z" opacity=".5"/><path d="M110 170v-48M290 170v-48M110 122h180M110 146h180M110 122l30 24 30-24 30 24 30-24 30 24 30-24"/></g><rect x="104" y="58" width="192" height="58" rx="6" fill="rgba(250,185,0,.14)" stroke="#fab900" stroke-width="2.2"/><text x="200" y="100" text-anchor="middle" fill="#fff4d6" style="font:800 34px Montserrat,sans-serif;letter-spacing:4px">LOGO</text></svg>`,
  stele:`<svg viewBox="0 0 400 300" aria-hidden="true"><g ${Y}><rect x="160" y="20" width="80" height="250" rx="8"/><path d="M150 270h100v20H150z"/><path d="M175 150h50M175 172h50M175 194h50M175 216h50" opacity=".55"/></g><circle cx="200" cy="80" r="30" fill="rgba(250,185,0,.16)" stroke="#fab900" stroke-width="2.2"/><path d="M188 80a12 12 0 1 1 24 0c0 6-5 9-5 15h-14c0-6-5-9-5-15z" fill="#fff4d6"/></svg>`,
  stand:`<svg viewBox="0 0 400 300" aria-hidden="true"><g ${Y}><path d="M40 270h320M70 270V60h260v210M70 60l40-30h180l40 30"/><path d="M110 30v30M290 30v30" opacity=".6"/><rect x="150" y="190" width="100" height="80" rx="4"/><rect x="110" y="95" width="180" height="70" rx="4" opacity=".7"/><path d="M95 270v-60h30v60M275 270v-60h30v60" opacity=".55"/></g><rect x="160" y="205" width="80" height="18" rx="3" fill="rgba(250,185,0,.3)"/><text x="200" y="138" text-anchor="middle" fill="#fff4d6" style="font:800 24px Montserrat,sans-serif;letter-spacing:3px">BRAND</text></svg>`,
  print:`<svg viewBox="0 0 400 300" aria-hidden="true"><g ${Y}><path d="M70 90l150-40 40 150-150 40z" opacity=".5"/><path d="M95 105l150-35 35 150-150 35z" opacity=".75"/><rect x="130" y="100" width="150" height="180" rx="4" transform="rotate(-6 205 190)"/></g><g transform="rotate(-6 205 190)"><rect x="150" y="125" width="110" height="40" rx="3" fill="rgba(250,185,0,.25)"/><path d="M150 185h110M150 205h80M150 225h95" stroke="#fff4d6" stroke-width="3" stroke-linecap="round"/></g><g ${Y}><rect x="285" y="200" width="80" height="48" rx="4" transform="rotate(10 325 224)"/></g></svg>`
};
const artHTML = (k, red) => `<span class="art${red ? ' r' : ''}">${ART[k]}</span>`;

/* ---------- картинки ---------- */
function pic(name, {alt = '', sizes = '(max-width:900px) 100vw, 33vw', eager = false} = {}){
  const m = B.IMG[name]; if (!m) return '';
  const [w, h, ws] = m, set = ext => ws.map(x => `/img/p/${name}-${x}.${ext} ${x}w`).join(', ');
  return `<picture><img src="/img/p/${name}-${ws[Math.min(1, ws.length - 1)]}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}
const PR = Object.fromEntries(B.projects.map(p => [p.id, p]));
const item = id => { const t = L.projects[id]; if (!t) return null; return { id, img:id, cat:PR[id]?.cat || '', size:PR[id]?.size || 's', brand:t[0], title:t[1], what:t[2] }; };
const workHTML = (p, size = p.size) => `<button class="work ${size} lit-in" type="button" data-open="${p.id}" data-cat="${p.cat}">
  ${pic(p.img, {alt:`${p.title} — ${p.brand}`, sizes: size === 'wide' ? '(max-width:900px) 100vw, 66vw' : '(max-width:600px) 100vw, (max-width:900px) 50vw, 33vw'})}
  <span class="cap"><span>${esc(p.brand)}</span><b class="t">${esc(p.title)}</b></span></button>`;


/* ---------- первый экран: смена работ ---------- */
{
  const bgEl = $('#heroBg'), dots = $('#hdots'), tag = $('#heroTag'), HS = B.heroSlides, Z = B.heroSizes;
  let i = 0, timer = 0, paused = reduce;
  const srcset = (b, ws, ext) => ws.map(w => `/img/p/${b}-${w}.${ext} ${w}w`).join(', ');
  const slide = ([d, m, , pos]) => `<img class="hb-fill" src="/img/p/${d}-800.webp" alt="" aria-hidden="true" decoding="async" loading="lazy"><picture><source media="(max-width:700px)" type="image/webp" srcset="${srcset(m, Z.m, 'webp')}" sizes="100vw"><img src="/img/p/${d}-1280.webp" srcset="${srcset(d, Z.d, 'webp')}" sizes="(max-width:900px) 100vw, 46vw" alt="" style="object-position:${pos || '50% 50%'}" decoding="async"></picture>`;
  // пропорции кадра — чтобы на десктопе фото стояло целиком и мягко растворялось сверху и снизу
  bgEl.addEventListener('load', e => { const im = e.target; if (im.tagName === 'IMG' && !im.classList.contains('hb-fill') && im.naturalWidth) im.closest('picture').style.setProperty('--ar', Math.min(1.65, im.naturalWidth / im.naturalHeight)); }, true);
  { const im = $('#heroImg'); if (im.complete && im.naturalWidth) im.closest('picture').style.setProperty('--ar', Math.min(1.65, im.naturalWidth / im.naturalHeight)); }
  const lab = k => { const s = HS[k]; if (s[4]) { const [b, t] = U[s[4]]; return {b, t}; } const p = item(s[2]); return {b:p.brand, t:p.title.toLowerCase()}; };
  const label = k => { const l = lab(k); return `<b>${esc(l.b)}</b> ${esc(l.t)}`; };
  dots.innerHTML = HS.map((s, k) => `<button type="button" aria-label="${esc(lab(k).b)}" aria-current="${k === 0}"><i></i></button>`).join('');
  tag.innerHTML = label(0);
  // кадр подгружается только перед показом: текущий + следующий, чтобы мобильный трафик оставался лёгким
  const ensure = k => { const s = $$('.sl', bgEl)[(k + HS.length) % HS.length]; if (s && !s.firstChild) s.innerHTML = slide(HS[(k + HS.length) % HS.length]); };
  const go = k => { const sl = $$('.sl', bgEl); if (sl.length < HS.length) return; i = (k + HS.length) % HS.length; ensure(i); ensure(i + 1);
    sl.forEach((s, n) => s.classList.toggle('on', n === i)); $$('button', dots).forEach((b, n) => { b.setAttribute('aria-current', n === i); });
    tag.innerHTML = label(i); };
  const auto = () => { clearInterval(timer); dots.classList.toggle('paused', paused); if (!paused) timer = setInterval(() => go(i + 1), 6000); };
  dots.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; go($$('button', dots).indexOf(b)); auto(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(timer); else auto(); });
  // главный экран не виден — слайды не переключаем, лента с надписью стоит: меньше работы браузеру при скролле ниже
  const rib = $('.ribbon svg');
  new IntersectionObserver(([en]) => { dots.classList.toggle('off', !en.isIntersecting); if (en.isIntersecting) { auto(); rib?.unpauseAnimations?.(); } else { clearInterval(timer); rib?.pauseAnimations?.(); } }).observe($('.hero'));
  const more = () => { bgEl.insertAdjacentHTML('beforeend', HS.slice(1).map(() => '<div class="sl"></div>').join('')); ensure(1); auto(); };
  if (document.readyState === 'complete') setTimeout(more, 1200); else addEventListener('load', () => setTimeout(more, 1200));
}


/* ---------- звонок: запасной вариант, если ссылка tel: не открылась (например, во встроенном просмотре) ---------- */
{
  const framed = (() => { try { return window.self !== window.top; } catch (_) { return true; } })();
  const cd = document.createElement('dialog'); cd.className = 'call-dlg'; cd.setAttribute('aria-labelledby', 'callT');
  cd.innerHTML = `<button class="x" type="button" aria-label="${esc(U.close)}" data-cx>${ico('close', 20)}</button>
    <p class="kick" id="callT"><i></i>${esc(U.callT)}</p>
    <a class="num" href="${B.phoneHref}" target="_top" data-loc="call_dialog">${esc(B.phone)}</a>
    <p class="note">${esc(U.callNote)}</p>
    <div class="row"><a class="btn btn-y" href="${B.phoneHref}" target="_top" data-loc="call_dialog">${ico('tel', 18)} ${esc(U.callNow)}</a>
    <button class="btn btn-o" type="button" data-copy>${esc(U.callCopy)}</button>
    <a class="btn btn-o" href="${B.telegramHref}" target="_blank" rel="noopener" data-loc="call_dialog">${ico('tg', 18)} Telegram</a></div>`;
  document.body.append(cd);
  cd.addEventListener('click', async e => {
    if (e.target === cd || e.target.closest('[data-cx]')) { cd.close(); return; }
    const c = e.target.closest('[data-copy]'); if (!c) return;
    try { await navigator.clipboard.writeText(B.phone.replace(/\s/g, '')); c.textContent = U.callCopied; } catch (_) { const r = document.createRange(); r.selectNodeContents($('.num', cd)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="tel:"]'); if (!a || a.closest('.call-dlg')) return;
    if (framed) a.setAttribute('target', '_top');
    // если через мгновение страница всё ещё на экране (звонилка не открылась) — показываем номер
    const t0 = Date.now(); let left = false; const off = () => { left = true; };
    addEventListener('blur', off, { once:true }); document.addEventListener('visibilitychange', off, { once:true });
    setTimeout(() => { removeEventListener('blur', off); if (!left && !document.hidden && Date.now() - t0 < 3000 && !cd.open) { $('[data-copy]', cd).textContent = U.callCopy; cd.showModal(); } }, 900);
  });
}
/* ---------- работы ---------- */
const projects = B.projects.map(p => item(p.id));
const cats = [['all', U.all]].concat(SVCS.map(s => [s.id, s.short])).filter(([id]) => id === 'all' || projects.some(p => p.cat === id));
$('#filters').setAttribute('aria-label', U.filterAria);
$('#filters').innerHTML = cats.map(([id, n], i) => `<button class="chip" type="button" data-f="${id}" aria-pressed="${i === 0}">${esc(n)} <span class="n">${id === 'all' ? projects.length : projects.filter(p => p.cat === id).length}</span></button>`).join('');
$('#works').innerHTML = projects.map(p => workHTML(p)).join('');
const unclip = () => { $('#works').classList.remove('clip'); $('.more')?.remove(); };
$('#moreBtn').addEventListener('click', () => { unclip(); $$('#works .work')[12]?.focus(); });
$('#filters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f;
  unclip(); $$('#filters .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
  $$('#works .work').forEach(w => { w.hidden = !(f === 'all' || w.dataset.cat === f); w.classList.add('on'); }); T.push({event:'portfolio_filter', filter:f}); });

/* ---------- услуги: крупные карточки ---------- */
$('#cards').innerHTML = SVCS.map((s, i) => `<a class="card ${s.size || ''}${s.img ? ' lit-in' : ''}" href="#${s.route}">
  ${s.img ? pic(s.img, {alt:s.name, sizes: s.size === 'big' ? '(max-width:900px) 100vw, 50vw' : '(max-width:900px) 100vw, 25vw'}) : artHTML(s.art, i % 2)}
  <span class="body"><span class="no">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p>
  <ul>${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul><span class="go">${esc(U.more)} ${ico('arr', 16)}</span></span></a>`).join('');
$('#ftrSvc').innerHTML = SVCS.map(s => `<li><a href="#${s.route}">${esc(s.name)}</a></li>`).join('');
$('#mnavSvc').innerHTML = SVCS.map(s => `<a href="#${s.route}">${esc(s.name)}</a>`).join('');
$('#furnPics').innerHTML = ['lounge','reception'].map(id => workHTML(item(id), '')).join('');

/* ---------- процесс ---------- */
/* ---------- как вывеска загорается: сцена, привязанная к скроллу ---------- */
$('#steps').innerHTML = U.steps.map(([t, d], i) => `<li data-i="${i}"><span class="no">0${i + 1}<small>/ 04</small></span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');
$('#pbar').innerHTML = U.stage.map((t, i) => `<div><span><b>0${i + 1}</b>${esc(t)}</span><i><u></u></i></div>`).join('');
(() => {
  const wrap = $('#procWrap'), scene = $('#stage'), obj = $('#obj'), q = c => $('.' + c, scene);
  const L = { bp:q('sc-bp'), wall:q('sc-wall'), warm:q('sc-warm'), sk:q('o-sk'), skIn:$('.o-sk .o-in', scene), dim:$('.s-dim', scene),
    face:q('o-face'), lit:q('o-lit'), glow:q('o-glow'), cut:q('o-cut'), cutIn:$('.o-cut .o-in', scene), beam:q('o-beam'), cta:q('p-cta') };
  const ext = $$('.o-ext', scene), lis = $$('#steps li'), segs = $$('#pbar div'), bars = $$('#pbar u');
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const r = (p, a, b) => sm((p - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  let top = 0, span = 1, W = 1, cur = -1, goal = 0, raf = 0, step = -1, flick = false, active = false;
  const cache = new Map(); // пишем в DOM только изменившиеся значения
  const set = (el, prop, v) => { const k = el; let m = cache.get(k); if (!m) cache.set(k, m = {}); if (m[prop] === v) return; m[prop] = v; el.style[prop] = v; };
  const measure = () => { const b = wrap.getBoundingClientRect(); top = b.top + scrollY; span = Math.max(1, wrap.offsetHeight - innerHeight); W = obj.offsetWidth; };
  const target = () => { const t = Math.min(1, Math.max(0, (scrollY - top) / span)); return t * 4.3 - 0.15; };
  function paint(P){
    const o = (el, v) => set(el, 'opacity', v.toFixed(3));
    // 1. эскиз: контур прорисовывается слева направо, затем размеры
    const sk = r(P, -0.15, 0.7), skOut = 1 - r(P, 1.05, 1.5);
    set(L.sk, 'transform', `translateZ(2px) translateX(${((sk - 1) * W).toFixed(1)}px)`); set(L.skIn, 'transform', `translateX(${((1 - sk) * W).toFixed(1)}px)`);
    o(L.sk, skOut); o(L.dim, r(P, 0.45, 0.85) * (1 - r(P, 0.95, 1.2)));
    o(L.bp, 1 - 0.75 * r(P, 1.2, 2.2) - 0.25 * r(P, 2.9, 3.3));
    // 2. 3D: появляется лицевая часть и глубина, вывеска поворачивается
    o(L.face, r(P, 1.0, 1.35)); const e = r(P, 1.05, 1.45); ext.forEach(x => o(x, e));
    const turn = r(P, 1.0, 1.7) * (1 - r(P, 2.85, 3.4));
    const sc = mix(0.9, 1, r(P, 0.8, 1.6)) * mix(1, 1.06, r(P, 3.2, 3.9));
    set(obj, 'transform', `rotateX(${(turn * 12).toFixed(2)}deg) rotateY(${(turn * -30).toFixed(2)}deg) scale(${sc.toFixed(4)})`);
    // 3. производство: лазер проходит по буквам, за ним остаётся готовый акрил
    const u = r(P, 2.05, 2.8);
    o(L.beam, r(P, 1.98, 2.08) * (1 - r(P, 2.8, 2.92))); set(L.beam, 'transform', `translateZ(3px) translateX(${(u * W).toFixed(1)}px)`);
    o(L.cut, P > 1.98 ? 1 : 0);
    set(L.cut, 'transform', `translateZ(.5px) translateX(${((u - 1) * W).toFixed(1)}px)`); set(L.cutIn, 'transform', `translateX(${((1 - u) * W).toFixed(1)}px)`);
    // 4. свет: фасад, тёплая подсветка, свечение с миганием при включении
    o(L.wall, r(P, 2.95, 3.35)); o(L.lit, r(P, 3.2, 3.45)); const g = r(P, 3.22, 3.6); o(L.glow, g); o(L.warm, g);
    if (P > 3.25 && !flick) { flick = true; L.glow.classList.add('flick'); } else if (P < 3.05 && flick) { flick = false; L.glow.classList.remove('flick'); }
    const c = r(P, 3.55, 3.85); o(L.cta, c); if (L.cta.classList.contains('on') !== c > 0.05) L.cta.classList.toggle('on');
    // тексты шагов и шкала
    lis.forEach((li, i) => { const d = Math.abs(P - (i + 0.5)), v = i === 0 && P < 0.5 || i === 3 && P > 3.5 ? 1 : 1 - sm((d - 0.36) / 0.14);
      o(li, v); set(li, 'transform', `translateY(${((1 - v) * (P > i + 0.5 ? -18 : 18)).toFixed(1)}px)`); const h = String(v < 0.5); if (li.getAttribute('aria-hidden') !== h) li.setAttribute('aria-hidden', h); });
    bars.forEach((b, i) => set(b, 'transform', `scaleX(${Math.min(1, Math.max(0, P - i)).toFixed(3)})`));
    const s2 = Math.max(0, Math.min(3, Math.floor(P)));
    if (s2 !== step) { step = s2; scene.dataset.s = s2; segs.forEach((d, i) => d.classList.toggle('on', i <= s2)); }
  }
  // плавное догоняние: колесо мыши прыгает рывками, сцена — нет
  function tick(){ raf = 0; const d = goal - cur; cur = Math.abs(d) < 0.002 ? goal : cur + d * 0.16; paint(cur); if (cur !== goal) raf = requestAnimationFrame(tick); }
  const kick = () => { goal = target(); if (cur < -0.9) cur = goal; if (!raf) raf = requestAnimationFrame(tick); };
  if (reduce) { requestAnimationFrame(() => { W = obj.offsetWidth; paint(4.2); }); return; }
  new IntersectionObserver(es => { active = es[0].isIntersecting; if (active) { measure(); kick(); } }, { rootMargin:'200px 0px' }).observe(wrap);
  addEventListener('scroll', () => { if (active) kick(); }, { passive:true });
  addEventListener('resize', () => { measure(); kick(); });
  document.fonts?.ready.then(() => { measure(); kick(); });
  measure(); cur = -1; kick();
})();

/* ---------- клиенты ---------- */
const logos = B.logos.map(([f, n, h]) => `<li><span class="lg" style="--h:${h}px"><img class="w" src="/img/logos/${f}.webp" alt="${esc(n)}" loading="lazy" decoding="async"><img class="c" src="/img/logos/${f}-c.webp" alt="" loading="lazy" decoding="async"></span></li>`);
// каждая половина ленты шире любого экрана: набор повторяем, чтобы при сдвиге на 50 % справа не было пустоты
// (на обычных экранах хватает одного набора на половину, на очень широких — двух; раньше было по три — лишние 160 картинок в DOM)
const half = Math.ceil(logos.length / 2), k = innerWidth > 2100 ? 2 : 1, row = a => { const once = a.join(''), more = once.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"'); return once + more.repeat(2 * k - 1); };
$('#mq1').innerHTML = row(logos.slice(0, half)); $('#mq2').innerHTML = row(logos.slice(half));
// ленты логотипов стоят, пока их не видно
$$('.marq').forEach(m => new IntersectionObserver(([en]) => m.classList.toggle('off', !en.isIntersecting)).observe(m));

/* ---------- проект в диалоге ---------- */
const dlg = $('#dlg'); let list = [], li = 0, back = null;
function openProject(id, l){ list = l?.length ? l : projects.map(p => p.id); li = Math.max(0, list.indexOf(id)); back = document.activeElement; paintDlg(); if (!dlg.open) dlg.showModal(); T.push({event:'view_project', project_id:id}); }
function paintDlg(){
  const p = item(list[li]), s = S[p.cat];
  dlg.innerHTML = `<button class="x" type="button" aria-label="${esc(U.close)}" data-x>${ico('close', 22)}</button>
  <div class="dlg"><div class="ph">${pic(p.img, {alt:p.title, sizes:'(max-width:900px) 100vw, 64vw', eager:true})}</div>
  <div class="dlg-b"><p class="y">${esc(p.brand)}</p><h2 id="dlgTitle" style="font-size:clamp(26px,2.6vw,38px);font-weight:800">${esc(p.title)}</h2>
  ${p.what ? `<p class="lead">${esc(p.what)}</p>` : ''}
  ${s ? `<a class="chip" href="#${s.route}" data-x style="justify-self:start">${esc(s.name)} ${ico('arr', 14)}</a>` : ''}
  <a class="btn btn-y" href="#zayavka" data-like="${p.id}">${esc(U.like)} ${ico('arr')}</a>
  ${list.length > 1 ? `<div class="dlg-nav"><button type="button" data-step="-1">${esc(U.prev)}</button><button type="button" data-step="1">${esc(U.next)}</button></div>` : ''}</div></div>`;
}
dlg.addEventListener('click', e => {
  if (e.target === dlg || e.target.closest('[data-x]')) { dlg.close(); return; }
  const st = e.target.closest('[data-step]'); if (st) { li = (li + +st.dataset.step + list.length) % list.length; paintDlg(); $(`[data-step="${st.dataset.step}"]`, dlg)?.focus(); return; }
  const lk = e.target.closest('[data-like]'); if (lk) { e.preventDefault(); back = null; dlg.close(); const p = item(lk.dataset.like); if (!document.body.dataset.page.startsWith('lp_')) { orderPrefill = L.order.likeTpl.replace('{p}', p.title).slice(0, 120); if (location.hash === '#zakaz-proekt') openOrder('zakaz-proekt'); else location.hash = 'zakaz-proekt'; return; }
  forms.forEach(f => f.setRef(p)); goTo('zayavka', '#lead-main [name=name]'); }
});
// свидетельство о регистрации в подвале
{ const cd2 = $('#certDlg'), im = $('img', cd2); im.alt = U.certAlt; $('#certOpen img').alt = U.certAlt; $('[data-cx]', cd2).setAttribute('aria-label', U.close);
  $('#certOpen').addEventListener('click', () => { cd2.showModal(); T.push({event:'view_certificate'}); });
  cd2.addEventListener('click', e => { if (e.target === cd2 || e.target.closest('[data-cx]')) cd2.close(); }); }
dlg.addEventListener('keydown', e => { if (list.length > 1 && /Arrow(Left|Right)/.test(e.key) && !e.target.closest('input,textarea')) { li = (li + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length; paintDlg(); } });
dlg.addEventListener('close', () => back?.focus?.());
document.addEventListener('click', e => { const c = e.target.closest('[data-open]:not(#mnav)'); if (c) { const l = $$('[data-open]:not(#mnav)', c.parentElement).filter(x => !x.hidden).map(x => x.dataset.open); openProject(c.dataset.open, l); } });

/* ---------- форма заявки ---------- */
const forms = [];
function mountForm(host, {id, service = '', fixed = false, title = U.fTitle, sub = U.fSub, lvl = 3}){
  host.innerHTML = `<form class="form" id="${id}" novalidate data-loc="form-${id}"><div class="fields">
    <h${lvl} class="ft">${esc(title)}</h${lvl}><p class="sub">${esc(sub)}</p>
    ${fixed ? `<input type="hidden" name="service" value="${service}">` : `<fieldset class="fld"><legend class="lbl">${esc(U.fWhat)}</legend><div class="choices">${SVCS.map(s => `<label><input type="radio" name="service" value="${s.id}" ${s.id === service ? 'checked' : ''}><span>${esc(s.short)}</span></label>`).join('')}<label><input type="radio" name="service" value="other"><span>${esc(U.fOther)}</span></label></div></fieldset>`}
    <div class="two">
      <div class="fld"><label for="${id}-name">${esc(U.fName)}</label><input class="inp" id="${id}-name" name="name" autocomplete="name" required aria-describedby="${id}-name-e" placeholder="${esc(U.fNamePh)}"><p class="err" id="${id}-name-e"></p></div>
      <div class="fld"><label for="${id}-phone">${esc(U.fPhone)}</label><input class="inp" id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="${id}-phone-e" placeholder="+998 __ ___ __ __"><p class="err" id="${id}-phone-e"></p></div>
    </div>
    <fieldset class="fld"><legend class="lbl">${esc(U.fPref)}</legend><div class="choices"><label><input type="radio" name="contact_pref" value="call" checked><span>${esc(U.fCall)}</span></label><label><input type="radio" name="contact_pref" value="telegram"><span>${esc(U.fTg)}</span></label></div></fieldset>
    <div class="fld"><label for="${id}-msg">${esc(U.fMsg)} <span class="opt">${esc(U.fOpt)}</span></label><textarea class="inp" id="${id}-msg" name="message" placeholder="${esc(U.fMsgPh)}"></textarea></div>
    <input type="hidden" name="reference_project"><p class="ref" hidden></p>
    <button type="button" class="more-btn" aria-expanded="false" aria-controls="${id}-brief">${esc(U.fMore)} ${ico('plus')}</button>
    <div class="brief" id="${id}-brief" hidden></div>
    <div class="fld"><span class="lbl">${esc(U.fFiles)} <span class="opt">${esc(U.fOpt)}</span></span>
      <label class="drop" for="${id}-file">${ico('file', 28)}<span><b class="fh"></b><small>${esc(fill(U.fFileTypes, {n:C.maxFileMB}))}</small></span><input id="${id}-file" type="file" name="files" multiple accept=".jpg,.jpeg,.png,.webp,.heic,.pdf,.ai,.cdr,.eps,.svg,.zip,.rar"></label>
      <ul class="files"></ul><p class="err file-e"></p></div>
    <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <button class="btn btn-y" type="submit"><span>${esc(U.fSend)}</span></button>
    <p class="legal">${U.fLegal}</p>${C.demo ? `<p class="demo-note">${esc(U.fDemo)}</p>` : ''}
    <div class="status" role="alert"></div></div>
    <div class="done" tabindex="-1"><span class="tick">${ico('check', 30)}</span><h3 style="font-size:28px">${esc(U.dTitle)}</h3><p class="dmsg" style="color:#d3d5d8"></p><p style="font-size:14px;color:var(--mute)">${esc(U.dNo)} <code class="lid"></code></p>
      <div style="display:flex;flex-wrap:wrap;gap:10px"><a class="btn btn-o" href="${B.telegramHref}" data-loc="success">${ico('tg')} Telegram</a><button type="button" class="btn btn-o again" style="width:auto">${esc(U.dAgain)}</button></div></div>
  </form>`;
  const f = $('form', host), st = $('.status', f), btn = $('[type=submit]', f), tel = f.elements.phone;
  let leadId = null, started = false, sending = false, files = [];
  const svcVal = () => f.elements.service?.value || '';
  function renderBrief(){
    const Ld = L.landings[svcVal()];
    const br = Ld ? Ld.brief : [{k:'size', label:U.fGenLabel, type:'text', ph:U.fGenPh}];
    $('.brief', f).innerHTML = br.map(b => b.type === 'choice'
      ? `<fieldset class="fld"><legend class="lbl">${esc(b.label)}</legend><div class="choices">${b.opts.map(o => `<label><input type="radio" name="brief_${b.k}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`
      : `<div class="fld"><label for="${id}-b-${b.k}">${esc(b.label)}</label><input class="inp" id="${id}-b-${b.k}" name="brief_${b.k}" placeholder="${esc(b.ph || '')}"></div>`).join('');
    $('.fh', f).textContent = Ld ? Ld.fileHint : U.fFileHint;
  }
  renderBrief();
  f.addEventListener('change', e => { if (e.target.name === 'service') renderBrief(); });
  $('.more-btn', f).addEventListener('click', e => { const b = e.currentTarget, o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); $('.brief', f).hidden = !o; });
  f.addEventListener('input', () => { if (!started) { started = true; leadId = T.uuid(); T.push({event:'form_start', form_id:id, service:svcVal() || 'none'}); } });
  tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+998 '; });
  tel.addEventListener('blur', () => { if (tel.value.trim() === '+998') tel.value = ''; });
  tel.addEventListener('input', () => { let d = tel.value.replace(/\D/g, ''); if (!tel.value.startsWith('+')) d = d.startsWith('998') ? d : '998' + d; if (d.startsWith('998')) { d = d.slice(0, 12); tel.value = '+' + [d.slice(0,3), d.slice(3,5), d.slice(5,8), d.slice(8,10), d.slice(10,12)].filter(Boolean).join(' '); } });
  const fi = $('input[type=file]', f), drop = $('.drop', f);
  function addFiles(l){ const er = $('.file-e', f); er.textContent = ''; for (const x of l) { if (x.size > C.maxFileMB * 1048576) { er.textContent = fill(U.eFile, {f:x.name, n:C.maxFileMB}); continue; } if (files.length < 5) files.push(x); }
    $('.files', f).innerHTML = files.map((x, i) => `<li>${ico('file')}<span>${esc(x.name)} · ${(x.size / 1048576).toFixed(1)} MB</span><button type="button" data-rm="${i}">${esc(U.fRemove)}</button></li>`).join(''); if (!started && files.length) f.dispatchEvent(new Event('input')); }
  fi.addEventListener('change', () => { addFiles(fi.files); fi.value = ''; });
  ['dragenter','dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave','drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
  $('.files', f).addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); addFiles([]); } });
  const rules = { name: v => v.trim().length < 2 ? U.eName : '', phone: v => { const d = v.replace(/\D/g, ''); return !d || d === '998' ? U.ePhone : (d.startsWith('998') ? d.length !== 12 : d.length < 9) ? U.ePhoneFmt : ''; } };
  const setErr = (el, m) => { el.setAttribute('aria-invalid', !!m); $('#' + el.getAttribute('aria-describedby'), f).textContent = m || ''; };
  const check = () => [f.elements.name, tel].filter(el => { const m = rules[el.name](el.value); setErr(el, m); return m; });
  [f.elements.name, tel].forEach(el => el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true' && !rules[el.name](el.value)) setErr(el, ''); }));
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (sending) return; st.classList.remove('show');
    const errs = check();
    if (errs.length) { errs[0].focus(); T.push({event:'form_error', form_id:id, service:svcVal() || 'none', error_type:'validation', error_fields:errs.map(x => x.name).join(',')}); return; }
    if (!leadId) leadId = T.uuid();
    sending = true; btn.disabled = true; btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${esc(U.fSending)}</span>`;
    const a = T.attribution(), fd = new FormData(), put = (k, v) => fd.set(k, v ?? '');
    put('lead_id', leadId); put('created_at', new Date().toISOString()); put('form_id', id); put('service', svcVal() || 'other');
    put('name', f.elements.name.value.trim()); put('phone', T.normPhone(tel.value) || tel.value.trim()); put('contact_pref', $('input[name=contact_pref]:checked', f)?.value);
    put('message', f.elements.message.value.trim()); put('reference_project', f.elements.reference_project.value);
    const brief = {}; $$('[name^=brief_]', f).forEach(x => { if ((x.type !== 'radio' || x.checked) && x.value.trim()) brief[x.name.slice(6)] = x.value.trim(); }); put('brief', JSON.stringify(brief));
    put('page', location.pathname + location.hash); put('entry_page', a.entry?.page); put('referrer', a.entry?.referrer);
    put('attribution_last', JSON.stringify(a.last || {})); put('attribution_first', JSON.stringify(a.first || {}));
    ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','gbraid','wbraid'].forEach(k => put(k, a.last?.[k]));
    put('consent_ads', T.hasAdsConsent() ? '1' : '0'); put('lang', L.lang); put('website', f.elements.website.value);
    files.forEach(x => fd.append('files', x, x.name));
    let res; try { res = await T.sendLead(fd); } catch (_) { res = { ok:false, error:'network' }; }
    sending = false; btn.disabled = false; btn.innerHTML = `<span>${esc(U.fSend)}</span>`;
    if (res.ok) {
      await T.leadConfirmed({ lead_id:leadId, service:svcVal() || 'other', form_id:id, phone:tel.value });
      $('.dmsg', f).textContent = fill(U.dMsg, { name:fd.get('name'), how: fd.get('contact_pref') === 'telegram' ? U.dTgMsg : U.dCall, when: openNow() ? U.dToday : nextOpen() });
      $('.lid', f).textContent = leadId.slice(0, 8).toUpperCase(); f.classList.add('sent'); $('.done', f).focus();
    } else {
      st.innerHTML = `${U.sFail} ${esc(res.error === 'network' ? U.sNet : res.error === 'rate' ? U.sRate : U.sSrv)} ${esc(U.sKeep)} <a href="${B.phoneHref}" data-loc="form-error">${B.phone}</a>, <a href="${B.telegramHref}" data-loc="form-error">Telegram</a>.`;
      st.classList.add('show'); T.push({event:'form_error', form_id:id, service:svcVal() || 'none', error_type:res.error || 'server', error_fields:''});
    }
  });
  $('.again', f).addEventListener('click', () => { f.reset(); files = []; addFiles([]); f.classList.remove('sent'); started = false; leadId = null; setRef(null); renderBrief(); f.elements.name.focus(); });
  function setRef(p){ f.elements.reference_project.value = p ? p.id : ''; const r = $('.ref', f); r.hidden = !p;
    if (p) { r.innerHTML = `${esc(U.ref)} <b>${esc(p.title)}</b> · ${esc(p.brand)}`; if (!fixed && p.cat) { const rd = $(`input[name=service][value="${p.cat}"]`, f); if (rd) { rd.checked = true; renderBrief(); } } } }
  const api = { setRef, setService(s){ if (fixed) return; const r = $(`input[name=service][value="${s}"]`, f); if (r) { r.checked = true; renderBrief(); } }, setType(v){ $$('input[name=brief_type]', f).forEach(x => x.checked = x.value === v); } };
  forms.push(api); return api;
}
function tash(){ const p = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Tashkent', weekday:'short', hour:'numeric', minute:'numeric', hour12:false}).formatToParts(new Date()); const g = t => p.find(x => x.type === t)?.value; return { d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')), h:+g('hour') + +g('minute') / 60 }; }
function openNow(){ const n = tash(); return B.hours.some(r => r.days.includes(n.d) && n.h >= r.from && n.h < r.to); }
function nextOpen(){ const n = tash(); for (let k = 0; k < 8; k++) { const d = (n.d + k) % 7, r = B.hours.find(x => x.days.includes(d)); if (r && (k > 0 || n.h < r.from)) return `${k === 0 ? U.today : k === 1 ? U.tomorrow : U.days[d]} ${U.from} ${r.from}:00`; } return ''; }
function paintNow(){ const el = $('#now'), o = openNow(); el.classList.toggle('off', !o); $('span', el).textContent = o ? U.nowOpen : fill(U.nowClosed, {when:nextOpen()}); }
paintNow(); setInterval(paintNow, 60000);
const mainForm = mountForm($('#formMain'), { id:'lead-main' });

/* ---------- посадочные ---------- */
function bg(name, art, pos){ if (art) return `<div class="hero-bg art-bg">${ART[art]}</div>`; const m = B.IMG[name], ws = m[2]; return `<div class="hero-bg"><picture><img src="/img/p/${name}-${ws[ws.length - 1]}.webp" srcset="${ws.map(x => `/img/p/${name}-${x}.webp ${x}w`).join(', ')}" sizes="100vw" width="${m[0]}" height="${m[1]}" alt="" fetchpriority="high"></picture></div>`; }
function landingHTML(key, variant){
  const Lb = B.landings[key], Lt = L.landings[key], s = S[key], Vb = (variant && Lb.variants?.[variant]) || {}, Vt = (variant && Lt.variants?.[variant]) || {};
  const hero = Vb.hero || Lb.hero;
  const gal = (Vb.hero ? [Vb.hero, ...Lb.gallery.filter(g => g !== Vb.hero)] : Lb.gallery).map(item).filter(Boolean);
  return `<section class="lp-hero" aria-labelledby="lp-h1">${bg(hero, Vb.hero ? null : Lb.art, Vb.hero ? null : Lb.pos)}<div class="wrap lp-grid"><div>
    <p class="crumbs"><a href="${HOME}">${esc(U.crumbsHome)}</a><span>/</span><a href="#uslugi">${esc(U.crumbsSvc)}</a><span>/</span><span>${esc(s.name)}</span></p>
    <p class="kick"><i></i>${esc(Lt.kicker)} · ${esc(U.city)}</p>
    <h1 id="lp-h1">${esc(Vt.h1a || Lt.h1a)} <b>${esc(Vt.h1b || Lt.h1b)}</b></h1>
    <p class="lead">${esc(Vt.lead || Lt.lead)}</p>
    <div class="facts">${Lt.facts.map(([b, t]) => `<div><b>${esc(b)}</b><span>${esc(t)}</span></div>`).join('')}</div>
    ${{ pechat:'zakaz-banner', tablichki:'zakaz-tablichka' }[key] ? `<a class="o-lp-link" href="#${{ pechat:'zakaz-banner', tablichki:'zakaz-tablichka' }[key]}" data-cta="lp-order">${ico('pen')} ${esc(L.order.lpBtn)} ${ico('arr', 16)}</a>` : ''}
    <div class="lp-cta-m" data-loc="lp-hero"><a class="btn btn-y" href="#zayavka" data-cta="lp-hero">${esc(Lt.cta)}</a><a class="btn btn-o" href="${B.phoneHref}">${ico('tel')} ${esc(U.call)}</a></div>
  </div><aside class="lp-form" id="lpFormTop"></aside></div></section>
  ${gal.length ? `<section class="band" style="padding-top:clamp(40px,5vw,72px)"><div class="wrap">
    <div class="sec-head"><h2>${U.lpWorks}</h2><p class="lead">${esc(U.lpWorksLead)}</p></div>
    <div class="works">${gal.map((p, i) => workHTML(p, i === 0 ? 'wide' : 's')).join('')}</div></div></section>` : ''}
  <section class="band" style="padding-top:${gal.length ? 0 : 'clamp(40px,5vw,72px)'}"><div class="wrap">
    <div class="sec-head"><h2>${U.lpOpts}</h2><p class="lead">${esc(U.lpOptsLead)}</p></div>
    <div class="opts">${Lt.options.map(([t, d], i) => `<div class="opt-card"><span class="ring">${String(i + 1).padStart(2, '0')}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>
  <section class="band" style="padding-top:0"><div class="wrap tech"><div><h2>${U.lpTech}</h2></div><ul>${Lt.tech.map(t => `<li><i></i>${esc(t)}</li>`).join('')}</ul></div></section>
  <section class="band" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><h2>${U.lpPrice}</h2><p class="lead">${esc(U.lpPriceLead)}</p></div>
    <ol class="factors">${Lt.factors.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
    <div class="cta"><a class="btn btn-y" href="#zayavka" data-cta="lp-factors">${esc(Lt.cta)} ${ico('arr')}</a></div></div></section>
  <section class="band" style="padding-top:0"><div class="wrap tech"><div><h2>${U.lpFaq}</h2></div>
    <div class="faq">${Lt.faq.map(([q, a]) => `<details><summary>${esc(q)}${ico('plus', 20)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>
  <section class="band" style="padding-top:0"><div class="wrap"><p class="kick"><i></i>${esc(U.lpOther)}</p><div class="xl">${SVCS.filter(x => x.id !== s.id).map(o => `<a class="chip" href="#${o.route}">${esc(o.name)}</a>`).join('')}</div></div></section>`;
}

/* ---------- маршруты ---------- */
const ROUTES = {};
B.services.forEach(s => { ROUTES[s.route] = { key:s.id }; Object.keys(B.landings[s.id]?.variants || {}).forEach(v => ROUTES[`${s.route}-${v}`] = { key:s.id, variant:v }); });
let view = '';
function setView(v){ view = v; ['home','lp','privacy','zakaz','raboty','o-nas','zhaloby'].forEach(x => $('#view-' + x).hidden = x !== v); closeMenu(); }
/* онлайн-заказ: файлы конструктора грузятся только при первом открытии */
const ORDER_ROUTES = { 'zakaz':'', 'zakaz-banner':'banner', 'zakaz-karkas':'banner_frame', 'zakaz-tablichka':'sign', 'zakaz-beydzh':'badge', 'zakaz-proekt':'custom' };
let orderLoad = null, orderPrefill = null;
function chrome(page){
  document.body.dataset.page = page;
  const lp = page.startsWith('lp_');
  $('#leadText').textContent = lp ? U.leadLead : U.contactsLead;
  $('.dock .go').setAttribute('href', lp ? '#zayavka' : '#zakaz');
  const hc = $('#hdrCalc'); if (page === 'order') hc.setAttribute('aria-current', 'page'); else hc.removeAttribute('aria-current');
}
function loadOrder(){
  return orderLoad ||= new Promise((ok, fail) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/order.css'; document.head.append(css);
    const js = document.createElement('script'); js.src = '/order.js'; js.onload = ok; js.onerror = () => { orderLoad = null; fail(); }; document.body.append(js);
  });
}
async function openOrder(h){
  setView('zakaz'); meta(L.order.title, L.order.lead); chrome('order');
  $('#h-l').innerHTML = L.order.contactsH; scrollTo(0, 0);
  $$('.nav a').forEach(n => n.setAttribute('aria-current', n.getAttribute('href') === '#zakaz'));
  const box = $('#view-zakaz');
  // пока грузится конструктор, место под него занято, а блок контактов скрыт — страница не прыгает
  const lead = $('#zayavka');
  if (!window.CW_ORDER) { lead.style.visibility = 'hidden'; box.innerHTML = `<section class="band" style="padding-top:160px;min-height:100vh"><div class="wrap"><p class="kick"><i></i>${esc(L.order.kick)}</p><p class="lead">…</p></div></section>`; }
  try { await loadOrder(); } catch (_) { lead.style.visibility = ''; box.innerHTML = `<section class="band" style="padding-top:160px"><div class="wrap"><p class="lead">${esc(L.order.errSend)}</p></div></section>`; return; }
  window.CW_ORDER.mount(box, { product:ORDER_ROUTES[h], title:orderPrefill }); orderPrefill = null; lead.style.visibility = ''; observe();
}
function openAbout(){
  const A = L.about, box = $('#view-o-nas');
  if (!box.firstChild) {
    const ph = (n, sz, alt = '') => `<picture><img src="/img/p/${n}-1000.webp" srcset="/img/p/${n}-600.webp 600w, /img/p/${n}-1000.webp 1000w${sz ? `, /img/p/${n}-1600.webp 1600w` : ''}" sizes="(max-width:900px) 100vw, 50vw" alt="${esc(alt)}" loading="lazy" decoding="async"></picture>`;
    box.innerHTML = `
    <section class="band ab-hero"><div class="wrap">
      <p class="crumbs"><a href="${HOME}">${esc(U.crumbsHome)}</a> / <span>${esc(A.nav)}</span></p>
      <div class="ab-top"><div><p class="kick"><i></i>${esc(A.kick)}</p><h1>${esc(A.h1a)} <b>${esc(A.h1b)}</b></h1><p class="lead">${esc(A.lead)}</p></div>
        <figure class="ab-ph lit-in">${ph('showroom', 1)}<figcaption>${esc(U.officeCap1 || '')}</figcaption></figure></div>
      <div class="stats ab-stats">${U.stats.map(([b, t]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(t)}</span></div>`).join('')}</div>
      <div class="ab-text">${A.p.map(x => `<p>${esc(x)}</p>`).join('')}</div>
    </div></section>
    <section class="band ab-cycle"><div class="wrap"><h2>${A.cycleH}</h2><ol>${A.cycle.map(([t, d], i) => `<li><span>0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol></div></section>
    <section class="band ab-team" aria-labelledby="ab-th"><div class="wrap"><div class="sec-head"><h2 id="ab-th">${A.teamH}</h2><p class="lead">${esc(A.teamLead)}</p></div>
      <ul>${A.team.map(([f, n, r]) => `<li><figure><img src="/img/team/${f}.webp" width="400" height="600" alt="${esc(n)}" loading="lazy" decoding="async"></figure><b>${esc(n)}</b><span>${esc(r)}</span></li>`).join('')}</ul></div></section>
    <section class="band ab-cert"><div class="wrap"><button class="ab-cert-img" type="button" data-cert aria-label="${esc(A.certBtn)}"><img src="/img/cert-750.webp" width="749" height="1080" alt="${esc(U.certAlt)}" loading="lazy" decoding="async"></button>
      <div><h2>${A.certH}</h2><p class="lead">${esc(A.certP)}</p><dl>${A.certRows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <button class="btn btn-o" type="button" data-cert>${esc(A.certBtn)}</button></div></div></section>
    <section class="band ab-office"><div class="wrap"><div class="sec-head"><h2>${A.officeH}</h2><p class="lead">${esc(A.officeLead)}</p></div>
      <div class="ab-gal"><figure class="lit-in">${ph('reception2')}<figcaption>${esc(U.officeCap3 || '')}</figcaption></figure><figure class="lit-in">${ph('entrance')}<figcaption>${esc(U.officeCap2 || '')}</figcaption></figure></div></div></section>
    <section class="band ab-cta"><div class="wrap"><div class="ab-box"><div><h2>${A.ctaH}</h2><p class="lead">${esc(A.ctaP)}</p></div>
      <div class="cta"><a class="btn btn-y" href="#zakaz" data-cta="about">${esc(U.ctaCalc)} ${ico('arr')}</a><a class="btn btn-o" href="${B.tgHref || 'https://t.me/colourway_CRM'}" data-loc="about">Telegram</a></div></div></div></section>`;
    box.addEventListener('click', e => { if (e.target.closest('[data-cert]')) { $('#certDlg').showModal(); T.push({event:'view_certificate', place:'about'}); } });
  }
  setView('o-nas'); meta(A.title, A.lead); chrome('about'); $('#h-l').innerHTML = U.leadH; scrollTo(0, 0);
  $$('.nav a').forEach(n => n.setAttribute('aria-current', n.getAttribute('href') === '#o-nas'));
  T.captureAttribution(null, '/o-nas'); T.push({event:'page_view_virtual', page_path:'/o-nas', page_type:'about', language:L.lang}); observe();
}
/* ---------- жалобы и предложения: отдельная страница, это НЕ заявка — в конверсии Google Ads не попадает ---------- */
function openFeedback(){
  const F = L.fb, box = $('#view-zhaloby');
  if (!box.firstChild) {
    box.innerHTML = `<section class="band fb-page"><div class="wrap">
      <p class="crumbs"><a href="${HOME}">${esc(U.crumbsHome)}</a> / <span>${esc(F.nav)}</span></p>
      <div class="fb-grid"><div class="fb-intro"><p class="kick"><i></i>${esc(F.kick)}</p><h1>${esc(F.h1a)} <b>${esc(F.h1b)}</b></h1><p class="lead">${esc(F.lead)}</p>
        <ul class="fb-points">${F.points.map(x => `<li>${ico('check', 18)}<span>${esc(x)}</span></li>`).join('')}</ul>
        <p class="fb-call" data-loc="feedback"><a href="${B.phoneHref}">${esc(B.phone)}</a> · <a href="${B.telegramHref}">Telegram</a></p></div>
      <form class="form fb-form" id="feedback" novalidate><div class="fields">
        <h2 class="ft">${esc(F.formH)}</h2>
        <fieldset class="fld"><legend class="lbl">${esc(F.fType)}</legend><div class="choices">${F.types.map(([v, n], i) => `<label><input type="radio" name="type" value="${v}" ${i ? '' : 'checked'}><span>${esc(n)}</span></label>`).join('')}</div></fieldset>
        <div class="fld"><label for="fb-msg">${esc(F.fMsg)}</label><textarea class="inp" id="fb-msg" name="message" maxlength="2000" required aria-describedby="fb-msg-e" placeholder="${esc(F.fMsgPh)}"></textarea><p class="err" id="fb-msg-e"></p></div>
        <div class="fld"><label for="fb-order">${esc(F.fOrder)} <span class="opt">${esc(F.opt)}</span></label><input class="inp" id="fb-order" name="order_ref" maxlength="120" placeholder="${esc(F.fOrderPh)}"></div>
        <div class="two">
          <div class="fld"><label for="fb-name">${esc(F.fName)} <span class="opt">${esc(F.opt)}</span></label><input class="inp" id="fb-name" name="name" maxlength="80" autocomplete="name"></div>
          <div class="fld"><label for="fb-contact">${esc(F.fContact)} <span class="opt">${esc(F.opt)}</span></label><input class="inp" id="fb-contact" name="contact" maxlength="80" autocomplete="tel" aria-describedby="fb-contact-e" placeholder="${esc(F.fContactPh)}"><p class="err" id="fb-contact-e"></p></div>
        </div>
        <div class="fld"><span class="lbl">${esc(F.fFiles)} <span class="opt">${esc(F.opt)}</span></span>
          <label class="drop" for="fb-file">${ico('file', 28)}<span><b>${esc(F.fFilesBtn)}</b><small>${esc(F.fFilesHint)}</small></span><input id="fb-file" type="file" multiple accept=".jpg,.jpeg,.png,.webp,.heic,.pdf"></label>
          <ul class="files"></ul><p class="err file-e"></p></div>
        <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
        <button class="btn btn-y" type="submit"><span>${esc(F.send)}</span></button>
        <p class="legal">${F.legal}</p>${C.demo ? `<p class="demo-note">${esc(F.demo)}</p>` : ''}
        <div class="status" role="alert"></div></div>
        <div class="done" tabindex="-1"><span class="tick">${ico('check', 30)}</span><h2 class="ft" style="font-size:28px">${esc(F.okH)}</h2><p>${esc(F.okP)} <code class="lid"></code></p><p class="dmsg" style="color:#d3d5d8"></p>
          <div><button type="button" class="btn btn-o again" style="width:auto">${esc(F.again)}</button></div></div>
      </form></div></div></section>`;
    const f = $('#feedback'), st = $('.status', f), btn = $('[type=submit]', f), msg = f.elements.message, ct = f.elements.contact;
    let files = [], id = null, sending = false;
    const OK = /\.(jpe?g|png|webp|heic|pdf)$/i, MAX = 10 * 1048576;
    const setErr = (el, m) => { $('#' + el.id + '-e').textContent = m; el.setAttribute('aria-invalid', m ? 'true' : 'false'); };
    const rules = { message: v => v.trim().length < 10 ? F.eMsg : '',
      contact: v => { v = v.trim(); if (!v) return ''; if (/^@[a-zA-Z0-9_]{5,32}$/.test(v)) return ''; const d = v.replace(/\D/g, ''); return /^[+\d()\s.-]+$/.test(v) && (d.startsWith('998') ? d.length === 12 : d.length >= 9 && d.length <= 15) ? '' : F.eContact; } };
    [msg, ct].forEach(el => el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true' && !rules[el.name](el.value)) setErr(el, ''); }));
    const paint = () => { $('.files', f).innerHTML = files.map((x, i) => `<li>${ico('file')}<span>${esc(x.name)} · ${(x.size / 1048576).toFixed(1)} MB</span><button type="button" data-rm="${i}">${esc(F.remove)}</button></li>`).join(''); };
    const fi = $('#fb-file', f);
    fi.addEventListener('change', () => { const er = $('.file-e', f); er.textContent = '';
      for (const x of fi.files) { if (!OK.test(x.name) || x.size > MAX) { er.textContent = fill(F.eFile, { f:x.name }); continue; } if (files.length < 3) files.push(x); }
      fi.value = ''; paint(); });
    $('.files', f).addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); paint(); } });
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (sending) return; st.classList.remove('show');
      const bad = [msg, ct].filter(el => { const m = rules[el.name](el.value); setErr(el, m); return m; });
      if (bad.length) { bad[0].focus(); T.push({ event:'form_error', form_id:'feedback', error_type:'validation', error_fields:bad.map(x => x.name).join(',') }); return; }
      id ||= T.uuid(); sending = true; btn.disabled = true; btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${esc(F.sending)}</span>`;
      const type = $('input[name=type]:checked', f).value, contact = ct.value.trim(), fd = new FormData(), put = (k, v) => fd.set(k, v ?? '');
      put('id', id); put('type', type); put('message', msg.value.trim()); put('order_ref', f.elements.order_ref.value.trim()); put('name', f.elements.name.value.trim());
      put('contact', contact.startsWith('@') ? contact : (T.normPhone(contact) || contact)); put('lang', L.lang); put('page', location.pathname + location.hash); put('website', f.elements.website.value);
      files.forEach(x => fd.append('files', x, x.name));
      let res; try { res = await sendFeedback(fd); } catch (_) { res = { ok:false, error:'network' }; }
      sending = false; btn.disabled = false; btn.innerHTML = `<span>${esc(F.send)}</span>`;
      if (res.ok) {
        // только тип обращения — без текста, имени и контакта; это не generate_lead
        T.push({ event:'feedback_submit', feedback_type:type, has_contact:contact ? 1 : 0 });
        $('.lid', f).textContent = id.slice(0, 8).toUpperCase(); $('.dmsg', f).textContent = contact ? F.okReply : F.okAnon;
        f.classList.add('sent'); $('.done', f).focus();
      } else {
        st.innerHTML = `${esc(res.error === 'rate' ? F.errRate : F.err)} <a href="${B.phoneHref}" data-loc="feedback-error">${B.phone}</a>, <a href="${B.telegramHref}" data-loc="feedback-error">Telegram</a>.`;
        st.classList.add('show'); T.push({ event:'form_error', form_id:'feedback', error_type:res.error || 'server', error_fields:'' });
      }
    });
    $('.again', f).addEventListener('click', () => { f.reset(); files = []; paint(); id = null; f.classList.remove('sent'); msg.focus(); });
  }
  setView('zhaloby'); meta(F.title, F.desc); chrome('feedback'); $('#h-l').innerHTML = U.leadH; scrollTo(0, 0);
  $$('.nav a').forEach(n => n.removeAttribute('aria-current'));
  T.captureAttribution(null, '/zhaloby'); T.push({ event:'page_view_virtual', page_path:'/zhaloby', page_type:'feedback', language:L.lang }); observe();
}
async function sendFeedback(fd){
  if (C.demo) { await new Promise(r => setTimeout(r, 900)); return { ok:true, id:fd.get('id'), demo:true }; }
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 30000);
  try { const r = await fetch(C.feedbackEndpoint || '/api/feedback', { method:'POST', body:fd, credentials:'same-origin', signal:ctrl.signal });
    const j = await r.json().catch(() => ({})); return r.ok && j.ok && j.id === fd.get('id') ? j : { ok:false, error:r.status === 429 ? 'rate' : 'server' }; }
  finally { clearTimeout(to); }
}
function openWorks(){
  setView('raboty'); meta(`${U.nav.raboty} — Colour Way Design`, U.worksLead); chrome('works'); $('#h-l').innerHTML = U.leadH;
  unclip(); scrollTo(0, 0);
  $$('.nav a').forEach(n => n.setAttribute('aria-current', n.getAttribute('href') === '#raboty'));
  T.captureAttribution(null, '/raboty'); T.push({event:'page_view_virtual', page_path:'/raboty', page_type:'portfolio', language:L.lang}); observe();
}
function route(){
  const h = decodeURIComponent(location.hash.slice(1)) || PATH_KEY, r = ROUTES[h];
  if (r) {
    const Lt = L.landings[r.key];
    setView('lp'); $('#view-lp').innerHTML = landingHTML(r.key, r.variant);
    meta(Lt.title, (r.variant && Lt.variants?.[r.variant]?.lead) || Lt.lead); chrome('lp_' + r.key);
    const top = mountForm($('#lpFormTop'), { id:'lead-top', service:r.key, fixed:true, title:Lt.cta, sub:U.fSubLp, lvl:2 });
    forms.splice(forms.indexOf(top), 1);
    mainForm.setService(r.key);
    const vt = r.variant && Lt.variants?.[r.variant]?.type;
    if (vt) { const mb = $('#lead-main .more-btn'); if (mb.getAttribute('aria-expanded') !== 'true') mb.click(); mainForm.setType(vt); }
    $('#h-l').innerHTML = `${esc(Lt.cta)} ${U.lpLeadSuffix}`;
    scrollTo(0, 0); T.captureAttribution(null, '/' + h);
    T.push({event:'page_view_virtual', page_path:'/' + h, page_type:'landing', service:r.key, language:L.lang});
    observe(); return;
  }
  if (h in ORDER_ROUTES) { openOrder(h); return; }
  if (h === 'raboty') { openWorks(); return; }
  if (h === 'o-nas') { openAbout(); return; }
  if (h === 'zhaloby') { openFeedback(); return; }
  if (h === 'privacy') { setView('privacy'); meta(`${U.ftrPrivacy} — Colour Way Design`); chrome('privacy'); $('#h-l').innerHTML = U.leadH; scrollTo(0, 0); return; }
  const el = h && document.getElementById(h);
  if (view !== 'home' && (!el || $('#view-home').contains(el) || !h)) { setView('home'); meta(U.title, U.desc); chrome('home'); $('#h-l').innerHTML = U.leadH; }
  if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); else if (!h) scrollTo(0, 0);
}
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target) return;
  if (a.getAttribute('href') !== HOME || location.pathname !== HOME) return;
  e.preventDefault(); closeMenu(); history.pushState(null, '', HOME + location.search); route();
});
function goTo(id, focus){ const el = document.getElementById(id); if (!el) return; el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); if (focus && fine) setTimeout(() => $(focus)?.focus({ preventScroll:true }), reduce ? 0 : 500); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const id = decodeURIComponent(a.getAttribute('href').slice(1)); if ((id in ORDER_ROUTES || id === 'raboty' || id === 'o-nas' || id === 'zhaloby') && location.hash === '#' + id) { e.preventDefault(); closeMenu(); scrollTo({ top:0, behavior: reduce ? 'auto' : 'smooth' }); return; }
  if (!id || ROUTES[id] || id === 'privacy' || id === 'raboty' || id === 'o-nas' || id === 'zhaloby' || id in ORDER_ROUTES) return;
  if (id === 'zayavka' && document.body.dataset.page === 'home') { e.preventDefault(); closeMenu(); location.hash = 'zakaz'; return; }
  if (id === 'zayavka' && document.body.dataset.page === 'order' && $('#o-s4')) { e.preventDefault(); closeMenu(); $('#o-s4').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => fine && $('#o-name')?.focus({ preventScroll:true }), reduce ? 0 : 600); return; }
  const el = document.getElementById(id); if (el && !el.closest('[hidden]')) { e.preventDefault(); closeMenu(); goTo(id, id === 'zayavka' ? '#lead-main [name=name]' : null); }
});
document.addEventListener('click', e => { const a = e.target.closest('[data-cta]'); if (a) T.push({event:'cta_click', cta:a.dataset.cta}); });

/* ---------- шапка и меню ---------- */
const hdr = $('#hdr'), onScroll = () => hdr.classList.toggle('solid', scrollY > 40); onScroll(); addEventListener('scroll', onScroll, { passive:true });
const menuBtn = $('#menuBtn'), mnav = $('#mnav');
function closeMenu(){ mnav.dataset.open = 'false'; menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
menuBtn.addEventListener('click', () => { const o = mnav.dataset.open !== 'true'; mnav.dataset.open = o; menuBtn.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; hdr.classList.add('solid'); });
mnav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && mnav.dataset.open === 'true') { closeMenu(); menuBtn.focus(); } });
const navA = $$('.nav a');
const secObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) navA.forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin:'-45% 0px -50% 0px' });
['raboty','uslugi','mebel-blok','process','kontakty'].forEach(id => secObs.observe(document.getElementById(id)));

/* ---------- анимации ---------- */
let litObs = null;
function observe(){
  if (reduce || !('IntersectionObserver' in window)) { $$('.lit-in').forEach(x => x.classList.add('on')); return; }
  litObs ||= new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('on'); litObs.unobserve(en.target); } }), { rootMargin:'0px 0px -10% 0px' });
  $$('.lit-in:not(.on)').forEach(x => litObs.observe(x));
}
// страховка: при быстрой прокрутке или переходе по якорю включаем всё, что уже выше нижней кромки экрана
// проверка не чаще 4 раз в секунду и только пока есть невключённые картинки — чтобы не пересчитывать раскладку на каждом кадре скролла
let litT = 0;
addEventListener('scroll', () => { if (litT) return; litT = setTimeout(() => { litT = 0;
  const pend = $$('.lit-in:not(.on)'); if (!pend.length) return;
  requestAnimationFrame(() => pend.forEach(x => { if (x.getBoundingClientRect().top < innerHeight * .9) { x.classList.add('on'); litObs?.unobserve(x); } })); }, 250); }, { passive:true });
const cnt = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; cnt.unobserve(en.target); const el = en.target, to = +el.dataset.count, t0 = performance.now();
  const fmt = v => Math.round(v).toLocaleString(L.lang === 'en' ? 'en-US' : 'ru-RU').replace(/ /g, ' ') + '+';
  if (reduce) { el.textContent = fmt(to); return; }
  const tick = t => { const k = Math.min(1, (t - t0) / 1200); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }), { threshold:.6 });
$$('[data-count]').forEach(x => cnt.observe(x));
new IntersectionObserver(es => es.forEach(en => $('svg.bulb').classList.toggle('on', en.isIntersecting)), { threshold:.35 }).observe($('#zayavka'));
if (reduce) $('#ribAnim')?.remove();

/* ---------- согласие и проверка аналитики ---------- */
const cons = $('#consent');
if (!T.store.get('cw_consent')) cons.hidden = false;
cons.addEventListener('click', e => { const b = e.target.closest('[data-consent]'); if (b) { T.setConsent(b.dataset.consent); cons.hidden = true; } });
$('#consentOpen').addEventListener('click', () => { cons.hidden = false; $('button', cons).focus(); });
const qa = $('#qa'), log = [];
T.onPush(o => { log.unshift(o); log.length = Math.min(log.length, 30); if (!qa.hidden) paintQA(); });
function paintQA(){
  qa.innerHTML = `<button class="close" type="button" data-qa="x">×</button><h4>Analytics check</h4>
  <div class="row"><button type="button" data-qa="ad">Ads → svetovye</button><button type="button" data-qa="ad2">Ads → mebel</button><button type="button" data-qa="clear">Reset</button></div>
  <div class="row">${['ok','slow','error','offline'].map(m => `<button type="button" data-qa="m-${m}" aria-pressed="${T.demoMode === m}">${m}</button>`).join('')}</div>
  <pre>${esc(JSON.stringify(T.attribution(), null, 1))}</pre><h4 style="margin-top:12px">dataLayer</h4><pre>${esc(log.filter(x => x.event).map(x => JSON.stringify(x)).join('\n') || '—')}</pre>`;
}
qa.addEventListener('click', e => { const b = e.target.closest('[data-qa]'); if (!b) return; const k = b.dataset.qa;
  if (k === 'x') { qa.hidden = true; return; }
  if (k === 'ad') { T.captureAttribution(new URLSearchParams('utm_source=google&utm_medium=cpc&utm_campaign=signs_tashkent&utm_term=световые вывески&gclid=TeSt-' + Date.now().toString(36)), '/vyveski-i-obemnye-bukvy/?type=svetovye'); location.hash = 'vyveski-svetovye'; }
  if (k === 'ad2') { T.captureAttribution(new URLSearchParams('utm_source=google&utm_medium=cpc&utm_campaign=furniture_tashkent&utm_term=мебель для офиса&gbraid=TeSt-GB'), '/mebel-i-torgovoe-oborudovanie/'); location.hash = 'mebel'; }
  if (k === 'clear') { ['cw_attr_last','cw_attr_first','cw_tracked'].forEach(x => { try { localStorage.removeItem(x); } catch(_) {} }); try { sessionStorage.removeItem('cw_entry'); } catch(_) {} }
  if (k.startsWith('m-')) T.setDemo(k.slice(2));
  paintQA(); });
// панель проверки аналитики — только для разработчика: ?qa=1 в адресе
if (/[?&]qa=1\b/.test(location.search)) $('#qaOpen').addEventListener('click', () => { qa.hidden = false; paintQA(); }); else $('#qaOpen').remove();
if (/[?&]cw_debug=1/.test(location.search)) { qa.hidden = false; paintQA(); }

route(); observe();
}
// тексты расставлены — показываем шапку и главный экран (до этого они скрыты, чтобы страница не прыгала)
document.documentElement.classList.add('i18n');
