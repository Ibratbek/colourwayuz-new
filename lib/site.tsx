import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {preload} from 'react-dom';
import seo from './legacy/seo.json';
import {BODY} from './legacy/body';

export const ORIGIN = process.env.SITE_ORIGIN || 'https://colourway.uz';
export const LANGS = ['ru', 'uz', 'en'] as const;
export type Lang = (typeof LANGS)[number];

type Page = {title: string; description: string};
const DATA = seo as {langs: Record<Lang, {pages: Record<string, Page>; heroAlt: string}>; services: {id: string; path: string}[]};

/** Все адреса сайта без языкового префикса: '/', '/vyveski-i-obemnye-bukvy/', '/o-nas/' … */
export const PATHS = Object.keys(DATA.langs.ru.pages);

const prefix = (lang: Lang) => (lang === 'ru' ? '' : `/${lang}`);
export const url = (lang: Lang, path: string) => `${ORIGIN}${prefix(lang)}${path}`;
const toPath = (slug?: string[]) => (slug?.length ? `/${slug.join('/')}/` : '/');

/** Параметры для generateStaticParams: { slug: [] } для главной, { slug: ['vyveski-i-obemnye-bukvy'] } … */
export const staticParams = () => PATHS.map(p => ({slug: p.split('/').filter(Boolean)}));

export function pageMetadata(lang: Lang, slug?: string[]): Metadata {
  const path = toPath(slug);
  const page = DATA.langs[lang].pages[path];
  if (!page) notFound();
  const og = `${ORIGIN}/img/og.jpg`;
  return {
    metadataBase: new URL(ORIGIN),
    title: page.title,
    description: page.description,
    alternates: {
      canonical: url(lang, path),
      languages: {ru: url('ru', path), uz: url('uz', path), en: url('en', path), 'x-default': url('ru', path)}
    },
    openGraph: {
      type: 'website', siteName: 'Colour Way Design', title: page.title, description: page.description, url: url(lang, path),
      locale: {ru: 'ru_RU', uz: 'uz_UZ', en: 'en_US'}[lang],
      images: [{url: og, width: 1200, height: 630}]
    },
    twitter: {card: 'summary_large_image'},
    icons: {icon: FAVICON},
    other: {'theme-color': '#0e0f11'}
  };
}

/** Страница сайта: та же разметка, что в new/index.html; интерфейс собирает app.js. */
export function LegacyPage({slug}: {slug?: string[]}) {
  const path = toPath(slug);
  if (!DATA.langs.ru.pages[path]) notFound();
  if (path === '/') {
    // главный экран: фото подгружается сразу (как в new/index.html)
    preload('/img/p/hero-m-600.webp', {as: 'image', type: 'image/webp', imageSrcSet: '/img/p/hero-m-600.webp 600w, /img/p/hero-m-900.webp 900w, /img/p/hero-m-1200.webp 1200w', imageSizes: '100vw', media: '(max-width:700px)'});
    preload('/img/p/hero-1280.webp', {as: 'image', type: 'image/webp', imageSrcSet: '/img/p/hero-800.webp 800w, /img/p/hero-1280.webp 1280w, /img/p/hero-1920.webp 1920w, /img/p/hero-2400.webp 2400w', imageSizes: '(max-width:900px) 100vw, 46vw', media: '(min-width:701px)'});
  }
  return <div id="cw-app" style={{display: 'contents'}} suppressHydrationWarning dangerouslySetInnerHTML={{__html: BODY}} />;
}

const FAVICON = {url: '/favicon.svg', type: 'image/svg+xml'};

const LD_JSON = {
  '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': `${ORIGIN}/#org`, name: 'Colour Way Design', url: `${ORIGIN}/`,
  logo: `${ORIGIN}/img/og.jpg`, image: `${ORIGIN}/img/og.jpg`, telephone: '+998785550203', email: 'info@colourway.uz',
  address: {'@type': 'PostalAddress', streetAddress: 'массив ТТЗ, 2-й квартал, дом 2', addressLocality: 'Ташкент', addressRegion: 'Мирзо-Улугбекский район', addressCountry: 'UZ'},
  openingHoursSpecification: [
    {'@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00'},
    {'@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '16:00'}
  ],
  sameAs: ['https://www.instagram.com/colourway_uz/', 'https://t.me/colourway_CRM']
};

/** Корневой layout для каждого языка: <head> как в new/index.html. */
export function Shell({lang, children}: {lang: Lang; children: React.ReactNode}) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(LD_JSON)}} />
        <link rel="preload" href={`/fonts/montserrat-${lang === 'ru' ? 'cyrillic' : 'latin'}-wght-normal.woff2`} as="font" type="font/woff2" crossOrigin="" />
        <link rel="stylesheet" href="/fonts.css" />
        <link rel="stylesheet" href="/styles.css" />
        <script dangerouslySetInnerHTML={{__html: "document.documentElement.classList.add('js');setTimeout(()=>document.documentElement.classList.add('i18n'),2500)"}} />
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- согласие и dataLayer должны быть готовы до загрузки страницы */}
        <script src="/tracking.js" />
        {/* Google Ads (gtag.js): после tracking.js, чтобы consent default попал в dataLayer раньше config */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=AW-11559160845" />
        <script dangerouslySetInnerHTML={{__html: "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','AW-11559160845');"}} />
      </head>
      <body data-page="home" suppressHydrationWarning>{children}</body>
    </html>
  );
}
