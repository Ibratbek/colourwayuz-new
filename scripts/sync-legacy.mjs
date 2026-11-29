// Переносит статический сайт из ../new в Next.js без изменения интерфейса.
//   node scripts/sync-legacy.mjs [путь к папке new]
// Что делает:
//   1) копирует CSS, JS, шрифты и фото в public/ и переводит относительные пути в абсолютные
//      (иначе на адресах вроде /uz/vyveski-i-obemnye-bukvy/ картинки и скрипты не найдутся);
//   2) учит app.js открывать раздел по адресу страницы (а не только по #якорю) и переключать язык через /uz/, /en/;
//   3) достаёт разметку <body> из index.html → lib/legacy/body.ts;
//   4) собирает заголовки и описания всех страниц на трёх языках → lib/legacy/seo.json.
import {cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(process.argv[2] || join(root, '..', 'new'));
const pub = join(root, 'public');
const out = join(root, 'lib', 'legacy');
if (!existsSync(join(src, 'index.html'))) throw new Error(`Не найден ${src}/index.html`);

const read = f => readFileSync(join(src, f), 'utf8');
const write = (f, s) => { mkdirSync(dirname(f), {recursive: true}); writeFileSync(f, s); };
function must(s, from, to, file) {
  if (!s.includes(from)) throw new Error(`${file}: не найден фрагмент для замены:\n${from}`);
  return s.split(from).join(to);
}
// img/…, fonts/… → /img/…, /fonts/… (в кавычках, шаблонах, url() и списках srcset)
const absAssets = s => s.replace(/(["'`(]|, )(img|fonts)\//g, '$1/$2/');

/* ---------- 1. файлы ---------- */
for (const d of ['img', 'fonts']) { rmSync(join(pub, d), {recursive: true, force: true}); cpSync(join(src, d), join(pub, d), {recursive: true, filter: p => !p.endsWith('.DS_Store')}); }
for (const f of ['styles.css', 'order.css', 'fonts.css', 'data.common.js', 'lang.ru.js', 'lang.uz.js', 'lang.en.js']) write(join(pub, f), absAssets(read(f)));

// tracking.js: адреса приёма заявок — с «/» в конце, как и все адреса Next.js в этом проекте (trailingSlash)
let tracking = read('tracking.js');
for (const ep of ['leads', 'feedback', 'custom-orders']) tracking = must(tracking, `'/api/${ep}'`, `'/api/${ep}/'`, 'tracking.js');
write(join(pub, 'tracking.js'), tracking);

// order.js
let order = absAssets(read('order.js'));
order = must(order, '<a href="#">', '<a href="${window.CW_HOME || \'/\'}">', 'order.js');
write(join(pub, 'order.js'), order);

// app.js
let app = absAssets(read('app.js'));
app = must(app, `css.href = 'order.css'`, `css.href = '/order.css'`, 'app.js');
app = must(app, `js.src = 'order.js'`, `js.src = '/order.js'`, 'app.js');
app = must(app, '<a href="#">', '<a href="${HOME}">', 'app.js');
// общие константы: домашняя страница текущего языка и раздел, который задан адресом страницы
app = must(app, `const SVCS = B.services.map(s => S[s.id]);`, `const SVCS = B.services.map(s => S[s.id]);
const HOME = window.CW_HOME || '/';
const LANG_RE = /^\\/(uz|en)(?=\\/|$)/;
const PAGE_PATHS = { '/raboty/':'raboty', '/o-nas/':'o-nas', '/zakaz/':'zakaz', '/zhaloby/':'zhaloby', '/privacy/':'privacy' };
const PATH_KEY = (() => { const p = (location.pathname.replace(LANG_RE, '') || '/').replace(/\\/?$/, '/'); const s = B.services.find(x => x.path === p); return s ? s.route : PAGE_PATHS[p] || ''; })();
$$('a[href="/"]').forEach(a => a.setAttribute('href', HOME));`, 'app.js');
// язык переключается адресом /uz/…, /en/… (у каждого языка свои страницы для поисковиков)
app = must(app, `const u = new URL(location.href); u.searchParams.set('lang', b.dataset.lang); location.assign(u.href); });`,
  `const u = new URL(location.href); u.searchParams.delete('lang'); u.pathname = (b.dataset.lang === 'ru' ? '' : '/' + b.dataset.lang) + (u.pathname.replace(LANG_RE, '') || '/'); location.assign(u.href); });`, 'app.js');
app = must(app, `const h = decodeURIComponent(location.hash.slice(1)), r = ROUTES[h];`, `const h = decodeURIComponent(location.hash.slice(1)) || PATH_KEY, r = ROUTES[h];`, 'app.js');
// ссылка на главную, когда мы уже на главной: без перезагрузки, как раньше с href="#"
app = must(app, `addEventListener('hashchange', route);`, `addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target) return;
  if (a.getAttribute('href') !== HOME || location.pathname !== HOME) return;
  e.preventDefault(); closeMenu(); history.pushState(null, '', HOME + location.search); route();
});`, 'app.js');
write(join(pub, 'app.js'), app);

/* ---------- 2. разметка <body> ---------- */
const html = read('index.html');
const bodyStart = html.indexOf('>', html.indexOf('<body')) + 1;
const loaderStart = html.lastIndexOf('<script>');
if (bodyStart < 1 || loaderStart < bodyStart) throw new Error('index.html: не найдены <body> или загрузчик языка');
let body = absAssets(html.slice(bodyStart, loaderStart)).replace(/href="#"/g, 'href="/"');
// загрузчик языка: язык берётся из адреса (/uz/, /en/); ?lang= и сохранённый выбор переводят на адрес нужного языка
body += `<script>{const O=['ru','uz','en'],R=/^\\/(uz|en)(?=\\/|$)/,m=location.pathname.match(R),pl=m?m[1]:'ru',q=new URLSearchParams(location.search).get('lang');let s=null;try{s=localStorage.getItem('cw_lang')}catch(_){}
const want=O.includes(q)?q:(!m&&O.includes(s)?s:pl),u=new URL(location.href);u.searchParams.delete('lang');
if(want!==pl){u.pathname=(want==='ru'?'':'/'+want)+(u.pathname.replace(R,'')||'/');location.replace(u.href)}else{if(q)history.replaceState(null,'',u.href);
document.documentElement.lang=pl;window.CW_HOME=pl==='ru'?'/':'/'+pl+'/';
for(const f of['/data.common.js','/lang.'+pl+'.js','/app.js']){const e=document.createElement('script');e.src=f;e.async=false;document.body.appendChild(e)}}}</script>`;
write(join(out, 'body.ts'), `// Сгенерировано scripts/sync-legacy.mjs из new/index.html — не редактировать вручную.\nexport const BODY = ${JSON.stringify(body)};\n`);

/* ---------- 3. заголовки и описания страниц ---------- */
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const langs = {};
let services = [];
for (const lang of ['ru', 'uz', 'en']) {
  const ctx = {window: {}}; vm.createContext(ctx);
  vm.runInContext(read('data.common.js'), ctx); vm.runInContext(read(`lang.${lang}.js`), ctx);
  const B = ctx.window.CW_BASE, L = ctx.window.CW_L, U = L.ui;
  services = B.services.map(s => ({id: s.id, path: s.path}));
  const pages = {
    '/': {title: U.title, description: strip(U.desc)},
    '/raboty/': {title: `${U.nav.raboty} — Colour Way Design`, description: strip(U.worksLead)},
    '/o-nas/': {title: L.about.title, description: strip(L.about.lead)},
    '/zakaz/': {title: L.order.title, description: strip(L.order.lead)},
    '/zhaloby/': {title: L.fb.title, description: strip(L.fb.desc)},
    '/privacy/': {title: `${U.ftrPrivacy} — Colour Way Design`, description: strip(U.desc)}
  };
  for (const s of B.services) pages[s.path] = {title: L.landings[s.id].title, description: strip(L.landings[s.id].lead)};
  langs[lang] = {pages, heroAlt: U.heroAlt};
}
write(join(out, 'seo.json'), JSON.stringify({langs, services}, null, 1) + '\n');
console.log(`Готово: public/, lib/legacy/body.ts (${(body.length / 1024).toFixed(0)} КБ), lib/legacy/seo.json (${Object.keys(langs.ru.pages).length} страниц × 3 языка)`);
