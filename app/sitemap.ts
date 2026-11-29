import type {MetadataRoute} from 'next';
import {LANGS, PATHS, url} from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return LANGS.flatMap(lang => PATHS.map(path => ({
    url: url(lang, path),
    changeFrequency: 'monthly' as const,
    priority: path === '/' ? 1 : 0.8,
    alternates: {languages: Object.fromEntries(LANGS.map(l => [l, url(l, path)]))}
  })));
}
