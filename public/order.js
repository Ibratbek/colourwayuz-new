/* Colour Way — онлайн-заказ: изделия, размеры, предварительная стоимость, эскиз макета и отправка менеджеру.
   Перенесён из репозитория stayler1231/work и переписан под этот сайт.
   Формат отправки совместим с POST /api/custom-orders из server/lead-worker.mjs: id, name, contact, note, language,
   items (JSON), photo, design, website (ловушка для ботов). Дополнительно уходят поля атрибуции для CRM.
   Персональные данные в события аналитики не попадают. */
(() => {
const B = window.CW_BASE, L = window.CW_L, O = L.order, T = window.CW, C = window.CW_CONFIG || {}, CFG = B.order;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const num = n => Math.round(n).toLocaleString(L.lang === 'en' ? 'en-US' : 'ru-RU');
const dim = n => (Math.round(n * 100) / 100).toLocaleString(L.lang === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits:2 });
const ico = (id, w = 18) => `<svg width="${w}" height="${w}" aria-hidden="true"><use href="#${id}"/></svg>`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const UNITS = { m:{ scale:100, min:0.1, max:20, step:0.01 }, cm:{ scale:1, min:10, max:2000, step:1 } };
const TYPES = ['banner', 'banner_frame', 'sign', 'badge', 'custom'];
const isBanner = t => t === 'banner' || t === 'banner_frame';
const KEY = 'cw_order_v1';
const mem = { get(){ try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; } },
  set(v){ try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (_) { return false; } },
  del(){ try { localStorage.removeItem(KEY); } catch (_) {} } };

/* ---------- состояние ---------- */
const newItem = (type = 'banner') => ({ type, unit:'m', width:3, height:1, size:CFG.signSizes[0], quantity:1, title:'', design:{ bg:'#ffffff', els:[] } });
let S = { items:[], cur:-1 };
const saved = mem.get();
if (saved?.items?.length) { S.items = saved.items.slice(0, CFG.maxItems).filter(x => TYPES.includes(x.type)); S.cur = S.items.length ? 0 : -1; }
const cur = () => S.items[S.cur];
let started = false, designUsed = false;
const once = () => { if (!started) { started = true; T.push({ event:'order_start', language:L.lang }); } };
let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => {
  if (!mem.set({ items:S.items })) mem.set({ items:S.items.map(x => ({ ...x, design:{ ...x.design, els:x.design.els.filter(e => e.t !== 'image') } })) });
}, 400); };

/* ---------- размеры и расчёт ---------- */
function cm(it){ // физический размер изделия в см (для пропорций макета и проверки фото)
  if (isBanner(it.type)) { const k = UNITS[it.unit].scale; return [it.width * k, it.height * k]; }
  if (it.type === 'sign') return it.size.split('x').map(Number);
  if (it.type === 'badge') return CFG.badgeSize;
  return [120, 80];
}
function validSize(it){
  if (!isBanner(it.type)) return true;
  const k = UNITS[it.unit].scale;
  return [it.width, it.height].every(v => { const c = Math.round(v * k); return Number.isFinite(v) && c >= 10 && c <= 2000 && Math.abs(v * k - c) < 1e-6; });
}
function estimate(it){
  if (it.type === 'custom') return 0;
  const r = CFG.rates[it.type];
  if (isBanner(it.type)) { const [w, h] = cm(it); return Math.round(Math.round(w) * Math.round(h) / 10000 * r) * it.quantity; }
  return r * it.quantity;
}
const itemLabel = it => O.p[it.type].name;
function itemDetail(it){
  if (isBanner(it.type)) return `${dim(it.width)} × ${dim(it.height)} ${O.u[it.unit]}`;
  if (it.type === 'sign') return `${it.size.replace('x', ' × ')} ${O.u.cm}`;
  if (it.type === 'custom') return it.title.trim();
  return '';
}
function totals(){
  const priced = S.items.filter(x => x.type !== 'custom'), custom = S.items.some(x => x.type === 'custom');
  const sum = priced.reduce((a, x) => a + (validSize(x) ? estimate(x) : 0), 0);
  return { sum, from: priced.some(x => x.type === 'sign'), custom, priced: priced.length };
}

/* ---------- разметка ---------- */
const picHTML = (name, sizes = '(max-width:700px) 50vw, 220px') => { const m = B.IMG[name]; if (!m) return ''; const ws = m[2];
  return `<img src="/img/p/${name}-${ws[0]}.webp" srcset="${ws.map(x => `/img/p/${name}-${x}.webp ${x}w`).join(', ')}" sizes="${sizes}" width="${m[0]}" height="${m[1]}" alt="" loading="lazy" decoding="async">`; };
const money = (n, from) => { const v = `${num(n)} ${O.cur}`; return from ? fill(O.fromTpl, { n:v }) : v; };
const priceTag = t => t === 'custom' ? O.onReq : isBanner(t) ? `${money(CFG.rates[t])}/${O.u.m2}` : `${money(CFG.rates[t], t === 'sign')}/${O.pcs}`;

function shell(){
  return `<section class="o-hero"><div class="wrap">
    <p class="crumbs"><a href="${window.CW_HOME || '/'}">${esc(L.ui.crumbsHome)}</a><span>/</span><span>${esc(O.crumb)}</span></p>
    <p class="kick"><i></i>${esc(O.kick)}</p>
    <h1 id="o-h1">${esc(O.h1a)} <b>${esc(O.h1b)}</b></h1>
    <p class="lead">${esc(O.lead)}</p>
    <ol class="o-steps">${O.steps.map((s, i) => `<li><a href="#o-s${i + 1}" data-ostep="${i + 1}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(s)}</a></li>`).join('')}</ol>
  </div></section>
  <section class="band o-band"><div class="wrap o-grid">
    <div class="o-flow">
      <section class="o-step" id="o-s1" aria-labelledby="o-s1h"><h2 id="o-s1h"><span>01</span>${esc(O.steps[0])}</h2>
        <p class="o-note">${esc(O.s1note)}</p>
        <div class="o-tabs" id="o-tabs" role="tablist" aria-label="${esc(O.itemsAria)}"></div>
        <div class="o-prods" role="radiogroup" aria-labelledby="o-s1h">${TYPES.map(t => `<label class="o-prod"><input type="radio" name="o-type" value="${t}">
          <span class="o-pimg">${picHTML(CFG.img[t])}</span><span class="o-ptxt"><b>${esc(O.p[t].name)}</b><small>${esc(O.p[t].hint)}</small><em>${esc(priceTag(t))}</em></span></label>`).join('')}</div>
      </section>
      <section class="o-step" id="o-s2" aria-labelledby="o-s2h"><h2 id="o-s2h"><span>02</span>${esc(O.steps[1])}</h2><div id="o-params"></div></section>
      <section class="o-step" id="o-s3" aria-labelledby="o-s3h"><h2 id="o-s3h"><span>03</span>${esc(O.steps[2])} <small class="opt">${esc(O.optional)}</small></h2>
        <p class="o-note">${esc(O.edLead)}</p><div id="o-editor"></div></section>
      <section class="o-step" id="o-s4" aria-labelledby="o-s4h"><h2 id="o-s4h"><span>04</span>${esc(O.steps[3])}</h2>
        <div class="o-sum o-sum-m" id="o-sum-m"></div><div id="o-form"></div></section>
    </div>
    <aside class="o-side"><div class="o-sum" id="o-sum"></div></aside>
  </div></section>`;
}

/* ---------- шаг 1: изделия ---------- */
function renderTabs(){
  const tabs = $('#o-tabs');
  tabs.innerHTML = S.items.map((it, i) => `<span class="o-tab${i === S.cur ? ' on' : ''}"><button type="button" role="tab" aria-selected="${i === S.cur}" data-otab="${i}">${i + 1}. ${esc(itemLabel(it))}${itemDetail(it) ? ` · <small>${esc(itemDetail(it))}</small>` : ''}</button>${S.items.length > 1 ? `<button type="button" class="o-x" data-odel="${i}" aria-label="${esc(O.remove)} ${i + 1}">${ico('close', 14)}</button>` : ''}</span>`).join('')
    + (S.items.length && S.items.length < CFG.maxItems ? `<button type="button" class="o-addtab" data-oadd>${ico('plus', 16)} ${esc(O.addAnother)}</button>` : '')
    + (S.items.length >= CFG.maxItems ? `<span class="o-max">${esc(O.maxItems)}</span>` : '');
  tabs.hidden = !S.items.length;
  $$('input[name=o-type]').forEach(r => r.checked = !!cur() && r.value === cur().type);
}
function chooseType(t){
  once();
  if (!cur()) { S.items.push(newItem(t)); S.cur = 0; }
  else { const it = cur(); if (it.type !== t) { it.type = t; if (t === 'sign' && !CFG.signSizes.includes(it.size)) it.size = CFG.signSizes[0]; } }
  T.push({ event:'order_item', product:t });
  renderAll();
}

/* ---------- шаг 2: параметры ---------- */
function renderParams(){
  const box = $('#o-params'), it = cur();
  if (!it) { box.innerHTML = `<p class="o-empty">${esc(O.pickFirst)}</p>`; return; }
  const u = UNITS[it.unit];
  let h = '';
  if (isBanner(it.type)) {
    h += `<fieldset class="fld"><legend class="lbl">${esc(O.units)}</legend><div class="choices">${['m', 'cm'].map(k => `<label><input type="radio" name="o-unit" value="${k}"${it.unit === k ? ' checked' : ''}><span>${esc(O.uLong[k])}</span></label>`).join('')}</div></fieldset>
      <div class="two"><div class="fld"><label for="o-w">${esc(O.width)}, ${esc(O.u[it.unit])}</label><input class="inp" id="o-w" type="number" inputmode="decimal" min="${u.min}" max="${u.max}" step="${u.step}" value="${it.width}"></div>
      <div class="fld"><label for="o-h">${esc(O.height)}, ${esc(O.u[it.unit])}</label><input class="inp" id="o-h" type="number" inputmode="decimal" min="${u.min}" max="${u.max}" step="${u.step}" value="${it.height}"></div></div>
      <p class="err" id="o-size-err" role="alert"></p>
      <div class="fld"><span class="lbl">${esc(O.presets)}</span><div class="o-presets">${(CFG.presets[it.type] || []).map(([w, hh]) => `<button type="button" class="chip" data-preset="${w}x${hh}">${dim(w)} × ${dim(hh)} ${esc(O.u.m)}</button>`).join('')}</div></div>`;
  } else if (it.type === 'sign') {
    h += `<fieldset class="fld"><legend class="lbl">${esc(O.size)}</legend><div class="choices">${CFG.signSizes.map(s => `<label><input type="radio" name="o-size" value="${s}"${it.size === s ? ' checked' : ''}><span>${s.replace('x', ' × ')} ${esc(O.u.cm)}</span></label>`).join('')}</div></fieldset>`;
  } else if (it.type === 'custom') {
    h += `<div class="fld"><label for="o-title">${esc(O.customTitle)}</label><input class="inp" id="o-title" maxlength="120" placeholder="${esc(O.customPh)}" value="${esc(it.title)}"><p class="err" id="o-title-err" role="alert"></p></div>`;
  }
  h += `<div class="o-qtyrow"><div class="fld"><label for="o-qty">${esc(O.qty)}</label><div class="o-qty"><button type="button" data-q="-1" aria-label="−1">−</button><input class="inp" id="o-qty" type="number" inputmode="numeric" min="1" max="${CFG.maxQty}" step="1" value="${it.quantity}"><button type="button" data-q="1" aria-label="+1">+</button></div></div>
    <p class="o-line" id="o-line" aria-live="polite"></p></div>`;
  box.innerHTML = h;
  lineEst();
}
function lineEst(){
  const it = cur(), el = $('#o-line'); if (!it || !el) return;
  const ok = validSize(it);
  $('#o-size-err') && ($('#o-size-err').textContent = ok ? '' : fill(O.errSize, { min:dim(UNITS[it.unit].min), max:dim(UNITS[it.unit].max), u:O.u[it.unit] }));
  $('#o-w')?.setAttribute('aria-invalid', !ok); $('#o-h')?.setAttribute('aria-invalid', !ok);
  if (it.type === 'custom') { el.innerHTML = `<span>${esc(O.lineCustom)}</span>`; return; }
  if (!ok) { el.textContent = ''; return; }
  const [w, h] = cm(it), area = isBanner(it.type) ? `${dim(Math.round(w) * Math.round(h) / 10000)} ${O.u.m2} · ` : '';
  el.innerHTML = `<span>${esc(area)}${esc(O.lineEst)}</span><b>${esc(money(estimate(it), it.type === 'sign'))}</b>`;
}

/* ---------- сводка ---------- */
function renderSum(){
  const t = totals(), list = S.items.map((it, i) => `<li><button type="button" data-otab="${i}"><b>${esc(itemLabel(it))}</b><span>${esc([itemDetail(it), `× ${it.quantity}`].filter(Boolean).join(' · '))}</span></button>
    ${it.design.els.length ? `<canvas class="o-thumb" data-thumb="${i}" width="96" height="64" aria-label="${esc(O.designAttached)}"></canvas>` : ''}</li>`).join('');
  const amount = !S.items.length ? '—' : !t.priced ? O.onReq : money(t.sum, t.from);
  const html = `<p class="kick"><i></i>${esc(O.sumH)}</p>
    ${S.items.length ? `<ul class="o-list">${list}</ul>` : `<p class="o-empty">${esc(O.sumEmpty)}</p>`}
    <div class="o-total"><span>${esc(O.est)}</span><b aria-live="polite">${esc(amount)}</b>${t.custom && t.priced ? `<small>${esc(O.estCustom)}</small>` : ''}</div>
    <p class="o-fine">${esc(O.estNote)}</p>`;
  $('#o-sum').innerHTML = html + `<a class="btn btn-y" href="#o-s4" data-ostep="4">${esc(O.toContacts)} ${ico('arr')}</a>`;
  $('#o-sum-m').innerHTML = html;
  $$('canvas[data-thumb]').forEach(c => drawDesign(c.getContext('2d'), S.items[+c.dataset.thumb], c.width, c.height, false));
}

/* ---------- шаг 3: редактор макета ---------- */
const imgCache = new Map();
function getImg(src, cb){ let im = imgCache.get(src); if (im) { if (im.complete && im.naturalWidth) return im; im.addEventListener('load', cb, { once:true }); return null; } im = new Image(); im.addEventListener('load', cb, { once:true }); im.src = src; imgCache.set(src, im); return null; }
let ed = null; // { cv, ctx, W, H, sel, mode, hist, fut }
function aspect(it){ const [w, h] = cm(it); return Math.min(6, Math.max(1 / 3.5, w / h)); }
function editorHTML(){
  return `<div class="o-tools" role="toolbar" aria-label="${esc(O.toolsAria)}">
      <button type="button" data-tool="text">${ico('t', 18)}<span>${esc(O.tText)}</span></button>
      <label class="o-file"><input type="file" accept="image/png,image/jpeg,image/webp" data-tool-img><span>${ico('img', 18)}<span>${esc(O.tImage)}</span></span></label>
      <button type="button" class="o-icon" data-tool="rect" aria-label="${esc(O.tRect)}" title="${esc(O.tRect)}">${ico('sq', 18)}<span>${esc(O.tRect)}</span></button>
      <button type="button" class="o-icon" data-tool="ellipse" aria-label="${esc(O.tEllipse)}" title="${esc(O.tEllipse)}">${ico('ci', 18)}<span>${esc(O.tEllipse)}</span></button>
      <button type="button" data-tool="draw" aria-pressed="false">${ico('pen', 18)}<span>${esc(O.tDraw)}</span></button>
      <span class="o-tgroup"><button type="button" data-act="undo" aria-label="${esc(O.undo)}" title="${esc(O.undo)} (Ctrl+Z)">${ico('undo', 18)}</button>
      <button type="button" data-act="redo" aria-label="${esc(O.redo)}" title="${esc(O.redo)} (Ctrl+Shift+Z)">${ico('redo', 18)}</button>
      <label class="o-bg" title="${esc(O.bg)}"><span>${esc(O.bg)}</span><input type="color" data-act="bg"></label></span>
      <span class="o-view" role="group" aria-label="${esc(O.viewAria)}"><button type="button" data-view="2d" aria-pressed="true">2D</button><button type="button" data-view="3d" aria-pressed="false">3D</button></span>
    </div>
    <div class="o-stage-wrap"><div class="o-ruler-x" aria-hidden="true"><span></span></div><div class="o-ruler-y" aria-hidden="true"><span></span></div>
      <div class="o-stage"><canvas tabindex="0" aria-label="${esc(O.canvasAria)}"></canvas></div>
      <div class="o-3d" hidden tabindex="0" aria-label="${esc(O.hint3d)}"><div class="o3-obj"><div class="o3-face"><canvas aria-hidden="true"></canvas><i class="o3-sheen"></i></div><div class="o3-back"></div>
        <i class="o3-edge r"></i><i class="o3-edge l"></i><i class="o3-edge t"></i><i class="o3-edge b"></i><i class="o3-clip"></i></div><div class="o3-shadow"></div>
        <button type="button" class="o3-reset" data-act="reset3d">${esc(O.resetView)}</button></div></div>
    <p class="o-hint">${esc(O.hintDrag)}</p>
    <div class="o-props" id="o-props"></div>
    <div class="o-layers"><span class="lbl">${esc(O.layers)}</span><ul id="o-layers"></ul>
      <button type="button" class="o-clear" data-act="clear">${esc(O.clear)}</button></div>`;
}
function mountEditor(){
  const box = $('#o-editor'), it = cur();
  if (!it) { box.innerHTML = `<p class="o-empty">${esc(O.pickFirst)}</p>`; ed = null; return; }
  if (!ed || !box.contains(ed.cv)) {
    box.innerHTML = editorHTML();
    const cv = $('canvas', box);
    ed = { cv, ctx:cv.getContext('2d'), W:0, H:0, sel:-1, mode:'', hist:[], fut:[], drag:null };
    bindEditor(box);
    new ResizeObserver(() => layout()).observe($('.o-stage-wrap', box));
  }
  ed.sel = -1; ed.hist = []; ed.fut = []; ed.mode = ''; $('[data-tool=draw]').setAttribute('aria-pressed', 'false');
  layout(); renderLayers(); renderProps(); if (ed.view === '3d') paint3d();
}
/* 3D: то же изделие объёмом — лицевая сторона с макетом, торцы, оборот; вращение мышью или пальцем */
const DEPTH = { banner:4, banner_frame:26, sign:12, badge:8, custom:18 };
function setView(v){
  if (!ed) return; ed.view = v; const box_ = $('#o-editor'), d3 = v === '3d';
  box_.classList.toggle('is-3d', d3); $('.o-3d', box_).hidden = !d3; $('.o-stage', box_).hidden = d3;
  $$('[data-view]', box_).forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  $('.o-hint', box_).textContent = d3 ? O.hint3d : O.hintDrag;
  if (d3) { ed.sel = -1; renderProps(); paint3d(); T.push({ event:'order_3d', product:cur().type }); } else layout();
}
function paint3d(){
  const it = cur(); if (!it || !ed) return; const scene = $('.o-3d'), obj = $('.o3-obj'), cv = $('.o3-face canvas');
  const a = aspect(it), maxW = Math.min(scene.clientWidth * .74, 620), maxH = Math.min(360, Math.max(200, innerHeight * .42));
  let W = maxW, H = W / a; if (H > maxH) { H = maxH; W = H * a; } W = Math.round(Math.max(90, W)); H = Math.round(Math.max(50, H));
  const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); drawDesign(c, it, W, H, false, () => paint3d());
  obj.style.width = W + 'px'; obj.style.height = H + 'px'; obj.dataset.p = it.type; obj.style.setProperty('--d', (DEPTH[it.type] || 8) + 'px');
  obj.style.setProperty('--bg', it.design.bg); ed.rot ||= { x:8, y:-24 }; rot3d();
}
function rot3d(anim){ const obj = $('.o3-obj'); if (!obj) return; obj.classList.toggle('anim', !!anim);
  obj.style.transform = `rotateX(${ed.rot.x}deg) rotateY(${ed.rot.y}deg)`; obj.style.setProperty('--sh', `${Math.sin(ed.rot.y * Math.PI / 180) * 60}%`);
  $('.o3-shadow').style.transform = `translateX(${(-ed.rot.y * .5).toFixed(1)}px) scaleX(${(1 - Math.abs(Math.sin(ed.rot.y * Math.PI / 180)) * .35).toFixed(3)})`; }
function layout(){
  if (!ed) return; const it = cur(); if (!it) return;
  const wrap = $('.o-stage-wrap'), a = aspect(it);
  const maxW = wrap.clientWidth - 34, maxH = Math.min(520, Math.max(260, innerHeight * .55));
  let W = maxW, H = W / a; if (H > maxH) { H = maxH; W = H * a; }
  W = Math.max(120, Math.round(W)); H = Math.max(60, Math.round(H));
  const dpr = Math.min(2, devicePixelRatio || 1);
  ed.cv.style.width = W + 'px'; ed.cv.style.height = H + 'px'; ed.cv.width = W * dpr; ed.cv.height = H * dpr;
  ed.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ed.W = W; ed.H = H;
  const [wcm, hcm] = cm(it), f = v => v >= 100 ? `${dim(v / 100)} ${O.u.m}` : `${dim(v)} ${O.u.cm}`;
  $('.o-ruler-x span').textContent = f(wcm); $('.o-ruler-y span').textContent = f(hcm);
  $('.o-ruler-x').style.width = W + 'px'; $('.o-ruler-y').style.height = H + 'px';
  $('[data-act=bg]').value = it.design.bg;
  draw();
}
/* геометрия элементов (в пикселях холста) */
function textLines(e){ return String(e.text || ' ').split('\n'); }
function font(e, H){ return `${e.bold ? 800 : 600} ${Math.max(4, e.s * H)}px Montserrat, system-ui, sans-serif`; }
function box(e, W, H, ctx){
  if (e.t === 'text') { ctx.font = font(e, H); const ls = textLines(e), lh = e.s * H * 1.15; const w = Math.max(...ls.map(l => ctx.measureText(l).width), 8); const h = lh * ls.length; return { x:e.x * W - w / 2, y:e.y * H - h / 2, w, h }; }
  if (e.t === 'image') { const w = e.w * W, h = w * e.ar; return { x:e.x * W - w / 2, y:e.y * H - h / 2, w, h }; }
  if (e.t === 'path') { const xs = e.pts.map(p => p[0] * W), ys = e.pts.map(p => p[1] * H), pad = e.lw * Math.min(W, H) / 2; const x = Math.min(...xs) - pad, y = Math.min(...ys) - pad; return { x, y, w:Math.max(...xs) + pad - x, h:Math.max(...ys) + pad - y }; }
  const w = e.w * W, h = e.h * H; return { x:e.x * W - w / 2, y:e.y * H - h / 2, w, h };
}
function rr(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
/* изделие: основа, крепёж, рейки */
function drawBase(ctx, it, W, H, guides){
  const m = Math.min(W, H), bg = it.design.bg;
  ctx.save();
  if (it.type === 'sign' || it.type === 'badge') { rr(ctx, 0, 0, W, H, m * (it.type === 'badge' ? .16 : .07)); ctx.clip(); }
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  ctx.save();
  if (it.type === 'banner') { // люверсы примерно каждые 50 см
    const [wcm, hcm] = cm(it), r = Math.max(2.5, m * .018), inset = Math.max(6, m * .035);
    const nx = Math.max(2, Math.round(wcm / 50) + 1), ny = Math.max(2, Math.round(hcm / 50) + 1);
    const pts = []; for (let i = 0; i < nx; i++) { const x = inset + (W - 2 * inset) * i / (nx - 1); pts.push([x, inset], [x, H - inset]); }
    for (let j = 1; j < ny - 1; j++) { const y = inset + (H - 2 * inset) * j / (ny - 1); pts.push([inset, y], [W - inset, y]); }
    pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#c9ced4'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r * .5, 0, 7); ctx.fillStyle = '#5b6168'; ctx.fill(); });
  } else if (it.type === 'banner_frame') { // рейки сверху и снизу
    const rh = Math.max(5, H * .045); const g = ctx.createLinearGradient(0, 0, 0, rh); g.addColorStop(0, '#3a3f46'); g.addColorStop(1, '#1f2328');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, rh); ctx.fillRect(0, H - rh, W, rh);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, 0, W, 1); ctx.fillRect(0, H - rh, W, 1);
  } else if (it.type === 'sign') { // дистанционные держатели
    const r = Math.max(3, m * .045), in_ = m * .11;
    [[in_, in_], [W - in_, in_], [in_, H - in_], [W - in_, H - in_]].forEach(([x, y]) => { const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8d939a'); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); });
  }
  ctx.restore();
  if (guides) { const s = m * .05; ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(155,20,35,.55)'; ctx.lineWidth = 1; ctx.strokeRect(s, s, W - 2 * s, H - 2 * s); ctx.restore(); }
}
function drawEl(ctx, e, W, H, redraw){
  ctx.save();
  if (e.t === 'text') { ctx.font = font(e, H); ctx.fillStyle = e.color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const ls = textLines(e), lh = e.s * H * 1.15; ls.forEach((l, i) => ctx.fillText(l, e.x * W, e.y * H + (i - (ls.length - 1) / 2) * lh)); }
  else if (e.t === 'image') { const im = getImg(e.src, redraw); const b = box(e, W, H, ctx); if (im) ctx.drawImage(im, b.x, b.y, b.w, b.h); else { ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(b.x, b.y, b.w, b.h); } }
  else if (e.t === 'rect') { const b = box(e, W, H); ctx.fillStyle = e.color; ctx.fillRect(b.x, b.y, b.w, b.h); }
  else if (e.t === 'ellipse') { ctx.fillStyle = e.color; ctx.beginPath(); ctx.ellipse(e.x * W, e.y * H, e.w * W / 2, e.h * H / 2, 0, 0, 7); ctx.fill(); }
  else if (e.t === 'path') { ctx.strokeStyle = e.color; ctx.lineWidth = e.lw * Math.min(W, H); ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); e.pts.forEach(([x, y], i) => i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H)); if (e.pts.length === 1) ctx.lineTo(e.pts[0][0] * W + .1, e.pts[0][1] * H); ctx.stroke(); }
  ctx.restore();
}
function drawDesign(ctx, it, W, H, guides, redraw = () => renderSum()){
  ctx.clearRect(0, 0, W, H); drawBase(ctx, it, W, H, guides);
  it.design.els.forEach(e => drawEl(ctx, e, W, H, redraw));
}
function draw(){
  if (!ed) return; const it = cur(), { ctx, W, H } = ed;
  drawDesign(ctx, it, W, H, true, () => draw());
  const e = it.design.els[ed.sel];
  if (e) { const b = box(e, W, H, ctx); ctx.save(); ctx.strokeStyle = '#fab900'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8); ctx.setLineDash([]);
    if (e.t !== 'path') { ctx.fillStyle = '#fab900'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x + b.w + 4, b.y + b.h + 4, 7, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.restore(); }
}
/* история: отмена и возврат */
const snap = () => JSON.stringify(cur().design);
function commit(before){ if (before === snap()) return; ed.hist.push(before); if (ed.hist.length > 60) ed.hist.shift(); ed.fut = []; changed(); }
function undo(){ if (!ed?.hist.length) return; ed.fut.push(snap()); cur().design = JSON.parse(ed.hist.pop()); ed.sel = -1; changed(); }
function redo(){ if (!ed?.fut.length) return; ed.hist.push(snap()); cur().design = JSON.parse(ed.fut.pop()); ed.sel = -1; changed(); }
function changed(){ draw(); renderLayers(); renderProps(); renderSum(); save(); $('[data-act=undo]').disabled = !ed.hist.length; $('[data-act=redo]').disabled = !ed.fut.length;
  if (!designUsed && cur().design.els.length) { designUsed = true; T.push({ event:'order_design', product:cur().type }); } }
function addEl(e){ once(); const before = snap(); cur().design.els.push(e); ed.sel = cur().design.els.length - 1; commit(before); ed.cv.focus({ preventScroll:true }); }
const contrast = bg => { const n = parseInt(bg.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? '#111111' : '#ffffff'; };
function hit(px, py){
  const els = cur().design.els;
  for (let i = els.length - 1; i >= 0; i--) { const b = box(els[i], ed.W, ed.H, ed.ctx); if (px >= b.x - 4 && px <= b.x + b.w + 4 && py >= b.y - 4 && py <= b.y + b.h + 4) return i; }
  return -1;
}
function onHandle(px, py){ const e = cur().design.els[ed.sel]; if (!e || e.t === 'path') return false; const b = box(e, ed.W, ed.H, ed.ctx); return Math.hypot(px - (b.x + b.w + 4), py - (b.y + b.h + 4)) < 14; }
function bindEditor(box_){
  box_.addEventListener('click', e => {
    const tool = e.target.closest('[data-tool]')?.dataset.tool, act = e.target.closest('[data-act]')?.dataset.act;
    const it = cur(); if (!it) return;
    const ink = contrast(it.design.bg);
    if (tool === 'text') { addEl({ t:'text', x:.5, y:.5, s:.18, color:ink, bold:true, text:O.defaultText }); setTimeout(() => $('#o-ptext')?.select(), 0); }
    else if (tool === 'rect') { const d = .3 * Math.min(ed.W, ed.H); addEl({ t:'rect', x:.5, y:.5, w:d * 1.6 / ed.W, h:d / ed.H, color:'#9b1423' }); }
    else if (tool === 'ellipse') { const d = .3 * Math.min(ed.W, ed.H); addEl({ t:'ellipse', x:.5, y:.5, w:d / ed.W, h:d / ed.H, color:'#fab900' }); }
    else if (tool === 'draw') { ed.mode = ed.mode === 'draw' ? '' : 'draw'; e.target.closest('button').setAttribute('aria-pressed', ed.mode === 'draw'); ed.cv.classList.toggle('drawing', ed.mode === 'draw'); }
    else if (act === 'undo') undo(); else if (act === 'redo') redo();
    else if (act === 'reset3d') { ed.rot = { x:8, y:-24 }; rot3d(true); }
    const v = e.target.closest('[data-view]')?.dataset.view; if (v) setView(v);
    if (tool && ed.view === '3d') setView('2d');
    else if (act === 'clear') { if (!it.design.els.length) return; const before = snap(); it.design.els = []; ed.sel = -1; commit(before); }
    const lay = e.target.closest('[data-lay]'); if (lay) { ed.sel = +lay.dataset.lay; draw(); renderLayers(); renderProps(); ed.cv.focus({ preventScroll:true }); }
  });
  $('[data-act=bg]', box_).addEventListener('input', e => { const it = cur(); if (!ed.bgBefore) ed.bgBefore = snap(); it.design.bg = e.target.value; draw(); });
  $('[data-act=bg]', box_).addEventListener('change', () => { if (ed.bgBefore) { commit(ed.bgBefore); ed.bgBefore = null; } });
  $('[data-tool-img]', box_).addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) addImage(f); });
  { const sc = $('.o-3d', box_); let st = null;
    sc.addEventListener('pointerdown', ev => { if (ev.target.closest('button') || (ev.pointerType === 'mouse' && ev.button)) return; ev.preventDefault(); st = { id:ev.pointerId, x:ev.clientX, y:ev.clientY, rx:ed.rot.x, ry:ed.rot.y }; sc.setPointerCapture(ev.pointerId); sc.classList.add('grab'); });
    sc.addEventListener('pointermove', ev => { if (!st || st.id !== ev.pointerId) return; ed.rot.y = st.ry + (ev.clientX - st.x) * .6; ed.rot.x = Math.max(-50, Math.min(50, st.rx - (ev.clientY - st.y) * .35)); rot3d(); });
    const end = () => { st = null; sc.classList.remove('grab'); }; ['pointerup','pointercancel','lostpointercapture'].forEach(t => sc.addEventListener(t, end));
    sc.addEventListener('keydown', ev => { const k = { ArrowLeft:[0,-10], ArrowRight:[0,10], ArrowUp:[6,0], ArrowDown:[-6,0] }[ev.key]; if (!k) return; ev.preventDefault(); ed.rot.x = Math.max(-50, Math.min(50, ed.rot.x + k[0])); ed.rot.y += k[1]; rot3d(true); });
    new ResizeObserver(() => { if (ed?.view === '3d') paint3d(); }).observe(sc); }
  const cv = ed.cv, pos = ev => { const r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  cv.addEventListener('pointerdown', ev => {
    const [px, py] = pos(ev), it = cur(); cv.setPointerCapture(ev.pointerId); ev.preventDefault(); once();
    const before = snap();
    if (ed.mode === 'draw') { it.design.els.push({ t:'path', pts:[[px / ed.W, py / ed.H]], color:contrast(it.design.bg) === '#111111' ? '#9b1423' : '#fab900', lw:.012 }); ed.sel = -1; ed.drag = { kind:'draw', before }; draw(); return; }
    if (onHandle(px, py)) { const e = it.design.els[ed.sel], b = box(e, ed.W, ed.H, ed.ctx); ed.drag = { kind:'size', before, e0:{ ...e }, cx:b.x + b.w / 2, cy:b.y + b.h / 2, d0:Math.hypot(px - (b.x + b.w / 2), py - (b.y + b.h / 2)), px, py }; return; }
    const i = hit(px, py); ed.sel = i; renderLayers(); renderProps();
    if (i >= 0) { const e = it.design.els[i]; ed.drag = { kind:'move', before, px, py, e0:JSON.parse(JSON.stringify(e)) }; }
    draw();
  });
  cv.addEventListener('pointermove', ev => {
    const d = ed.drag; if (!d) { const [px, py] = pos(ev); cv.style.cursor = ed.mode === 'draw' ? 'crosshair' : onHandle(px, py) ? 'nwse-resize' : hit(px, py) >= 0 ? 'move' : 'default'; return; }
    const [px, py] = pos(ev), it = cur();
    if (d.kind === 'draw') { const p = it.design.els[it.design.els.length - 1]; p.pts.push([Math.min(1, Math.max(0, px / ed.W)), Math.min(1, Math.max(0, py / ed.H))]); draw(); return; }
    const e = it.design.els[ed.sel]; if (!e) return;
    if (d.kind === 'move') {
      const dx = (px - d.px) / ed.W, dy = (py - d.py) / ed.H;
      if (e.t === 'path') e.pts = d.e0.pts.map(([x, y]) => [x + dx, y + dy]);
      else { let nx = d.e0.x + dx, ny = d.e0.y + dy; if (Math.abs(nx - .5) < .015) nx = .5; if (Math.abs(ny - .5) < .015) ny = .5; e.x = Math.min(1, Math.max(0, nx)); e.y = Math.min(1, Math.max(0, ny)); }
    } else if (d.kind === 'size') {
      const k = Math.max(.1, Math.hypot(px - d.cx, py - d.cy) / Math.max(1, d.d0));
      if (e.t === 'text') e.s = Math.min(1.2, Math.max(.03, d.e0.s * k));
      else if (e.t === 'image') e.w = Math.min(1.5, Math.max(.04, d.e0.w * k));
      else { e.w = Math.min(1.5, Math.max(.03, 2 * Math.abs(px - d.cx) / ed.W)); e.h = Math.min(1.5, Math.max(.03, 2 * Math.abs(py - d.cy) / ed.H)); }
    }
    draw();
  });
  const end = () => { const d = ed.drag; if (!d) return; ed.drag = null; commit(d.before); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('keydown', ev => {
    const it = cur(), e = it?.design.els[ed.sel], z = ev.ctrlKey || ev.metaKey;
    if (z && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return; }
    if (z && ev.key.toLowerCase() === 'y') { ev.preventDefault(); redo(); return; }
    if (!e) return;
    const st = ev.shiftKey ? .05 : .01, mv = { ArrowLeft:[-st, 0], ArrowRight:[st, 0], ArrowUp:[0, -st], ArrowDown:[0, st] }[ev.key];
    if (mv) { ev.preventDefault(); const before = snap(); if (e.t === 'path') e.pts = e.pts.map(([x, y]) => [x + mv[0], y + mv[1]]); else { e.x = Math.min(1, Math.max(0, e.x + mv[0])); e.y = Math.min(1, Math.max(0, e.y + mv[1])); } commit(before); }
    else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); delEl(ed.sel); }
    else if (ev.key === 'Escape') { ed.sel = -1; draw(); renderLayers(); renderProps(); }
  });
}
function delEl(i){ const before = snap(); cur().design.els.splice(i, 1); ed.sel = -1; commit(before); }
function addImage(f){
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { status(O.errPhotoType, 'err'); return; }
  const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => {
    // для эскиза уменьшаем до 1600 px, исходный размер сохраняем для проверки качества печати
    const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const src = c.toDataURL(f.type === 'image/png' ? 'image/png' : 'image/jpeg', .9), ar = im.height / im.width;
    const a = ed.W / ed.H, w = Math.min(.6, .6 / (ar * a));
    imgCache.set(src, Object.assign(new Image(), { src }));
    addEl({ t:'image', x:.5, y:.5, w, ar, src, pw:im.width, ph:im.height, name:f.name.slice(0, 60) });
  }; im.src = rd.result; };
  rd.readAsDataURL(f);
}
function dpi(e){ const [wcm] = cm(cur()); const inch = e.w * wcm / 2.54; return inch > 0 ? Math.round(e.pw / inch) : 0; }
function renderLayers(){
  const ul = $('#o-layers'); if (!ul) return; const els = cur().design.els;
  const nm = e => e.t === 'text' ? `«${(e.text || '').slice(0, 24)}»` : e.t === 'image' ? `${O.tImage}${e.name ? ' · ' + e.name : ''}` : { rect:O.tRect, ellipse:O.tEllipse, path:O.tDraw }[e.t];
  ul.innerHTML = els.length ? els.map((e, i) => `<li><button type="button" data-lay="${i}" aria-pressed="${i === ed.sel}">${esc(nm(e))}</button></li>`).reverse().join('') : `<li class="o-empty">${esc(O.layersEmpty)}</li>`;
  $('.o-clear').hidden = !els.length;
}
function renderProps(){
  const p = $('#o-props'); if (!p) return; const e = cur().design.els[ed.sel];
  if (!e) { p.innerHTML = ''; p.hidden = true; return; }
  p.hidden = false;
  let h = '';
  if (e.t === 'text') h += `<div class="fld o-wide"><label for="o-ptext">${esc(O.textLbl)}</label><textarea class="inp" id="o-ptext" rows="2" maxlength="160">${esc(e.text)}</textarea></div>
    <label class="o-chk"><input type="checkbox" data-p="bold"${e.bold ? ' checked' : ''}> ${esc(O.bold)}</label>`;
  if (e.t !== 'image') h += `<label class="o-col"><span>${esc(O.color)}</span><input type="color" data-p="color" value="${e.color}"></label>`;
  if (e.t !== 'path') h += `<label class="o-rng"><span>${esc(O.sizeLbl)}</span><input type="range" data-p="size" min="${e.t === 'text' ? 3 : 4}" max="${e.t === 'text' ? 120 : 150}" value="${Math.round((e.t === 'text' ? e.s : e.w) * 100)}"></label>`;
  if (e.t === 'image') { const d = dpi(e), lim = isBanner(cur().type) ? 50 : cur().type === 'custom' ? 0 : 150;
    h += d && lim ? `<p class="o-dpi ${d >= lim ? 'ok' : 'low'}" role="status">${esc(fill(d >= lim ? O.dpiOk : O.dpiLow, { dpi:d }))}</p>` : ''; }
  h += `<div class="o-pbtns"><button type="button" class="chip" data-p="up">${esc(O.forward)}</button><button type="button" class="chip" data-p="down">${esc(O.backward)}</button><button type="button" class="chip" data-p="center">${esc(O.center)}</button><button type="button" class="chip o-delb" data-p="del">${ico('close', 14)} ${esc(O.remove)}</button></div>`;
  p.innerHTML = h;
  let before = null; const start = () => { if (!before) before = snap(); }, fin = () => { if (before) { commit(before); before = null; } };
  p.oninput = ev => { const k = ev.target.dataset.p || (ev.target.id === 'o-ptext' ? 'text' : ''); if (!k) return; start();
    if (k === 'text') e.text = ev.target.value; else if (k === 'color') e.color = ev.target.value;
    else if (k === 'size') { const v = +ev.target.value / 100; if (e.t === 'text') e.s = v; else if (e.t === 'image') e.w = v; else { const r = e.h / e.w; e.w = v; e.h = v * r; } }
    draw(); if (k === 'size' && e.t === 'image') { const d = $('.o-dpi', p), lim = isBanner(cur().type) ? 50 : 150, n = dpi(e); if (d) { d.className = `o-dpi ${n >= lim ? 'ok' : 'low'}`; d.textContent = fill(n >= lim ? O.dpiOk : O.dpiLow, { dpi:n }); } } };
  p.onchange = ev => { if (ev.target.dataset.p === 'bold') { start(); e.bold = ev.target.checked; } fin(); };
  $('#o-ptext', p)?.addEventListener('blur', fin);
  p.onclick = ev => { const k = ev.target.closest('[data-p]')?.dataset.p; const els = cur().design.els, i = ed.sel;
    if (k === 'del') delEl(i);
    else if (k === 'up' && i < els.length - 1) { const b = snap(); [els[i], els[i + 1]] = [els[i + 1], els[i]]; ed.sel = i + 1; commit(b); }
    else if (k === 'down' && i > 0) { const b = snap(); [els[i], els[i - 1]] = [els[i - 1], els[i]]; ed.sel = i - 1; commit(b); }
    else if (k === 'center' && e.t !== 'path') { const b = snap(); e.x = .5; e.y = .5; commit(b); } };
}

/* ---------- шаг 4: контакты и отправка ---------- */
function formHTML(){
  return `<form class="form o-formel" id="o-f" novalidate>
    <div class="two"><div class="fld"><label for="o-name">${esc(O.name)} <span aria-hidden="true">*</span></label><input class="inp" id="o-name" name="name" autocomplete="name" maxlength="80" required><p class="err" id="o-name-err"></p></div>
    <div class="fld"><label for="o-contact">${esc(O.contact)} <span aria-hidden="true">*</span></label><input class="inp" id="o-contact" name="contact" autocomplete="tel" inputmode="tel" maxlength="80" placeholder="${esc(O.contactPh)}" required><p class="err" id="o-contact-err"></p></div></div>
    <div class="fld"><label for="o-note">${esc(O.note)} <span class="opt">${esc(O.optional)}</span></label><textarea class="inp" id="o-note" name="note" maxlength="300" placeholder="${esc(O.notePh)}"></textarea></div>
    <div class="fld"><span class="lbl">${esc(O.photo)} <span class="opt">${esc(O.optional)}</span></span>
      <label class="drop"><input type="file" id="o-photo" accept="image/png,image/jpeg,image/webp">${ico('file', 22)}<span><b>${esc(O.photoBtn)}</b><small>${esc(O.photoHint)}</small></span></label>
      <ul class="files" id="o-photo-list"></ul><p class="err" id="o-photo-err"></p></div>
    <div class="o-hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <button class="btn btn-y" type="submit">${esc(O.send)} ${ico('arr')}</button>
    <p class="legal">${O.legal}</p>
    ${C.demo ? `<p class="demo-note">${esc(O.demo)}</p>` : ''}
    <div class="status" id="o-status" role="status" aria-live="polite"></div>
  </form>
  <div class="o-done" id="o-done" hidden tabindex="-1"></div>`;
}
function status(msg, kind){ const s = $('#o-status'); if (!s) return; s.className = `status show ${kind || ''}`; s.textContent = msg; }
const validContact = v => /^@[a-zA-Z0-9_]{5,32}$/.test(v) || (/^[+\d()\s.-]+$/.test(v) && (d => d.length >= 9 && d.length <= 15)(v.replace(/\D/g, '')));
function normContact(v){ v = v.trim(); if (v.startsWith('@')) return v; const d = v.replace(/\D/g, ''); if (d.length === 9) return '+998' + d; if (d.length === 12 && d.startsWith('998')) return '+' + d; return v.replace(/\s+/g, ' '); }
let photo = null, sending = false, orderId = null;
function bindForm(){
  const f = $('#o-f');
  let fs = false; f.addEventListener('input', () => { if (!fs) { fs = true; once(); T.push({ event:'form_start', form_id:'order', language:L.lang }); } });
  const chk = el => { const id = el.id; let msg = '';
    if (id === 'o-name' && el.value.trim().length < 2) msg = O.errName;
    if (id === 'o-contact' && !validContact(el.value.trim())) msg = O.errContact;
    $('#' + id + '-err').textContent = msg; el.setAttribute('aria-invalid', !!msg); return !msg; };
  ['o-name', 'o-contact'].forEach(id => { const el = $('#' + id); el.addEventListener('blur', () => el.value && chk(el)); el.addEventListener('input', () => el.getAttribute('aria-invalid') === 'true' && chk(el)); });
  $('#o-photo').addEventListener('change', e => { const fl = e.target.files[0]; e.target.value = ''; const err = $('#o-photo-err'); err.textContent = '';
    if (!fl) return; if (!/^image\/(png|jpeg|webp)$/.test(fl.type)) { err.textContent = O.errPhotoType; return; } if (fl.size > CFG.photoMaxMB * 1e6) { err.textContent = fill(O.errPhotoSize, { mb:CFG.photoMaxMB }); return; }
    photo = fl; $('#o-photo-list').innerHTML = `<li>${ico('file', 16)}<span>${esc(fl.name)}</span><button type="button" data-rmph>${esc(O.remove)}</button></li>`; });
  $('#o-photo-list').addEventListener('click', e => { if (e.target.closest('[data-rmph]')) { photo = null; $('#o-photo-list').innerHTML = ''; } });
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (sending) return;
    const bad = []; ['o-name', 'o-contact'].forEach(id => { if (!chk($('#' + id))) bad.push(id); });
    const badItem = S.items.findIndex(x => !validSize(x) || (x.type === 'custom' && x.title.trim().length < 2) || !(x.quantity >= 1 && x.quantity <= CFG.maxQty));
    if (badItem >= 0) { S.cur = badItem; renderAll(); goStep(2); const el = $('#o-title') || $('#o-w'); el?.focus({ preventScroll:true }); if ($('#o-title-err') && S.items[badItem].type === 'custom') $('#o-title-err').textContent = O.errTitle;
      T.push({ event:'form_error', form_id:'order', error_type:'validation', error_fields:'items' }); return; }
    if (bad.length) { $('#' + bad[0]).focus(); T.push({ event:'form_error', form_id:'order', error_type:'validation', error_fields:bad.map(x => x.slice(2)).join(',') }); return; }
    sending = true; const btn = $('button[type=submit]', f); btn.disabled = true; btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${esc(O.sending)}</span>`; status('', '');
    orderId ||= T.uuid();
    const contact = normContact($('#o-contact').value), fd = new FormData(), a = T.attribution(), put = (k, v) => fd.set(k, v ?? '');
    put('id', orderId); put('name', $('#o-name').value.trim()); put('contact', contact); put('note', $('#o-note').value.trim()); put('language', L.lang);
    put('items', JSON.stringify(S.items.map(serialize))); put('website', f.elements.website.value);
    if (photo) fd.set('photo', photo, photo.name);
    let res;
    try {
      const design = await exportDesign(); if (design) fd.set('design', design, 'colourway-design.' + (design.type === 'image/png' ? 'png' : 'jpg'));
      // атрибуция для CRM — сервер из stayler1231/work её игнорирует, расширенный сервер может сохранить
      put('page', location.pathname + location.hash); put('entry_page', a.entry?.page); put('attribution_first', JSON.stringify(a.first || {})); put('attribution_last', JSON.stringify(a.last || {}));
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid'].forEach(k => put(k, a.last?.[k])); put('consent_ads', T.hasAdsConsent() ? '1' : '0');
      res = await send(fd);
    } catch (err) { res = { ok:false, error:err?.message === 'design' ? 'design' : 'network' }; }
    sending = false; btn.disabled = false; btn.innerHTML = `${esc(O.send)} ${ico('arr')}`;
    if (!res.ok) { status(res.error === 'rate' ? O.errRate : res.error === 'design' ? O.errDesign : O.errSend, 'err'); T.push({ event:'form_error', form_id:'order', error_type:res.error || 'server' }); return; }
    const t = totals();
    await T.leadConfirmed({ lead_id:orderId, service:'order', form_id:'order', phone:contact.startsWith('@') ? '' : contact, value:t.sum, currency:'UZS' });
    done(orderId, res.demo);
  });
}
function serialize(it){
  if (isBanner(it.type)) return { type:it.type, quantity:it.quantity, unit:it.unit, width:+(+it.width).toFixed(2), height:+(+it.height).toFixed(2) };
  if (it.type === 'sign') return { type:'sign', quantity:it.quantity, size:it.size };
  if (it.type === 'custom') return { type:'custom', quantity:it.quantity, title:it.title.trim().slice(0, 120) };
  return { type:it.type, quantity:it.quantity };
}
async function send(fd){
  if (C.demo) { await new Promise(r => setTimeout(r, T.demoMode === 'slow' ? 3000 : 900)); if (T.demoMode === 'error') return { ok:false, error:'server' }; if (T.demoMode === 'offline') throw new TypeError('network'); return { ok:true, id:fd.get('id'), demo:true }; }
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 30000);
  try { const r = await fetch(C.orderEndpoint || '/api/custom-orders', { method:'POST', body:fd, credentials:'same-origin', signal:ctrl.signal });
    const j = await r.json().catch(() => ({})); return r.ok && j.ok && j.id === fd.get('id') ? j : { ok:false, error:r.status === 429 ? 'rate' : 'server' }; }
  finally { clearTimeout(to); }
}
/* один файл-эскиз со всеми макетами заказа (сервер принимает одно изображение до 5 МБ) */
async function exportDesign(){
  const list = S.items.filter(x => x.design.els.length); if (!list.length) return null;
  // ждём загрузки картинок
  await Promise.all(list.flatMap(it => it.design.els.filter(e => e.t === 'image').map(e => new Promise(r => { const im = getImg(e.src, r); if (im) r(); setTimeout(r, 4000); }))));
  const W = 1400, pad = 40, lab = 54, parts = list.map(it => { const a = aspect(it); let w = W - pad * 2, h = w / a; if (h > 760) { h = 760; w = h * a; } return { it, w:Math.round(w), h:Math.round(h) }; });
  const H = parts.reduce((s, p) => s + p.h + lab + pad, pad);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  ctx.fillStyle = '#f1f2f4'; ctx.fillRect(0, 0, W, H); let y = pad;
  for (const p of parts) {
    ctx.fillStyle = '#111'; ctx.font = '700 26px Montserrat, system-ui, sans-serif'; ctx.textBaseline = 'top';
    ctx.fillText(`${S.items.indexOf(p.it) + 1}. ${itemLabel(p.it)}${itemDetail(p.it) ? ' — ' + itemDetail(p.it) : ''} × ${p.it.quantity}`, pad, y); y += lab;
    ctx.save(); ctx.translate((W - p.w) / 2, y); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 18; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, p.w, p.h); ctx.shadowColor = 'transparent';
    drawDesign(ctx, p.it, p.w, p.h, false, () => {}); ctx.restore(); y += p.h + pad;
  }
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (blob && blob.size <= 4.8e6) return blob;
  const jpg = await new Promise(r => c.toBlob(r, 'image/jpeg', .88));
  if (jpg && jpg.size <= 4.8e6) return jpg;
  throw new Error('design');
}
function done(id, demo){
  const box = $('#o-done'), short = id.slice(0, 8).toUpperCase();
  box.innerHTML = `<p class="kick"><i></i>${esc(O.okKick)}</p><h3>${esc(O.okH)}</h3><p>${esc(fill(O.okP, { id:short }))}</p>
    ${demo ? `<p class="demo-note">${esc(O.demoDone)}</p>` : ''}
    <div class="o-done-btns"><a class="btn btn-y" href="${B.telegramHref}" target="_blank" rel="noopener">${ico('tg')} ${esc(O.okTg)}</a><button type="button" class="btn btn-o" data-onew>${esc(O.okNew)}</button></div>`;
  $('#o-f').hidden = true; box.hidden = false; box.focus({ preventScroll:true }); box.scrollIntoView({ behavior:reduce ? 'auto' : 'smooth', block:'center' });
  mem.del();
  box.querySelector('[data-onew]').addEventListener('click', () => { S = { items:[], cur:-1 }; orderId = null; photo = null; started = false; designUsed = false; ed = null; mountAll(root); scrollTo(0, 0); });
}

/* ---------- общий рендер и события ---------- */
let root = null;
function renderAll(){ renderTabs(); renderParams(); renderSum(); mountEditor(); save(); }
function goStep(n){ const el = $('#o-s' + n); el?.scrollIntoView({ behavior:reduce ? 'auto' : 'smooth', block:'start' }); }
function mountAll(el, opts = {}){
  root = el; el.innerHTML = shell();
  $('#o-form').innerHTML = formHTML(); bindForm();
  if (opts.product && TYPES.includes(opts.product) && !S.items.length) { S.items.push(newItem(opts.product)); S.cur = 0; }
  else if (opts.product && TYPES.includes(opts.product) && cur() && !cur().design.els.length && S.items.length === 1) cur().type = opts.product;
  if (opts.title && opts.product === 'custom') {
    let i = S.items.findIndex(x => x.type === 'custom' && !x.title.trim());
    if (i < 0 && S.items.length < CFG.maxItems) { S.items.push(newItem('custom')); i = S.items.length - 1; }
    if (i >= 0) { S.items[i].title = opts.title; S.cur = i; save(); }
  }
  renderAll();
  T.captureAttribution(null, '/zakaz');
  T.push({ event:'page_view_virtual', page_path:'/zakaz', page_type:'order', language:L.lang });
  if (el._obound) return; el._obound = true;
  el.addEventListener('change', e => {
    const t = e.target, it = cur();
    if (t.name === 'o-type') chooseType(t.value);
    else if (t.name === 'o-unit' && it) { const from = UNITS[it.unit].scale, to = UNITS[t.value].scale; it.width = +(it.width * from / to).toFixed(2); it.height = +(it.height * from / to).toFixed(2); it.unit = t.value; renderParams(); renderTabs(); renderSum(); layout(); save(); }
    else if (t.name === 'o-size' && it) { it.size = t.value; lineEst(); renderTabs(); renderSum(); layout(); save(); }
  });
  el.addEventListener('input', e => {
    const t = e.target, it = cur(); if (!it) return;
    if (t.id === 'o-w' || t.id === 'o-h') { it[t.id === 'o-w' ? 'width' : 'height'] = parseFloat(String(t.value).replace(',', '.')) || 0; lineEst(); renderTabs(); renderSum(); if (validSize(it)) layout(); save(); }
    else if (t.id === 'o-qty') { const q = Math.round(+t.value); if (q >= 1 && q <= CFG.maxQty) { it.quantity = q; lineEst(); renderTabs(); renderSum(); save(); } }
    else if (t.id === 'o-title') { it.title = t.value; $('#o-title-err').textContent = ''; renderTabs(); renderSum(); save(); }
  });
  el.addEventListener('click', e => {
    const q = e.target.closest('[data-q]'); if (q && cur()) { const it = cur(); it.quantity = Math.min(CFG.maxQty, Math.max(1, it.quantity + +q.dataset.q)); $('#o-qty').value = it.quantity; lineEst(); renderTabs(); renderSum(); save(); return; }
    const pr = e.target.closest('[data-preset]'); if (pr && cur()) { const it = cur(), [w, h] = pr.dataset.preset.split('x').map(Number), k = 100 / UNITS[it.unit].scale; it.width = +(w * k).toFixed(2); it.height = +(h * k).toFixed(2); renderParams(); renderTabs(); renderSum(); layout(); save(); return; }
    const tab = e.target.closest('[data-otab]'); if (tab) { S.cur = +tab.dataset.otab; renderAll(); if (tab.closest('.o-sum')) goStep(2); return; }
    const del = e.target.closest('[data-odel]'); if (del) { S.items.splice(+del.dataset.odel, 1); S.cur = Math.min(S.cur, S.items.length - 1); renderAll(); return; }
    if (e.target.closest('[data-oadd]')) { if (S.items.length >= CFG.maxItems) return; S.items.push(newItem(cur()?.type || 'banner')); S.cur = S.items.length - 1; renderAll(); goStep(1); return; }
    const st = e.target.closest('[data-ostep]'); if (st) { e.preventDefault(); goStep(st.dataset.ostep); }
  });
}
window.CW_ORDER = { mount:mountAll };
})();
