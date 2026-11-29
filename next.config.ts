import type {NextConfig} from 'next';

const security = [
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
  {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
  {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'},
  {key: 'Strict-Transport-Security', value: 'max-age=31536000'}
];

const nextConfig: NextConfig = {
  // `next dev` пишет в свою папку: иначе `npm run preview`/`build` во время работы dev-сервера ломает его (ENOENT … page.js)
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  // адреса страниц услуг из data.common.js заканчиваются на «/»
  trailingSlash: true,
  poweredByHeader: false,
  experimental: {globalNotFound: true},
  async headers() {
    return [
      {source: '/:path*', headers: security},
      {source: '/img/:path*', headers: [{key: 'Cache-Control', value: 'public, max-age=2592000'}]},
      {source: '/fonts/:path*', headers: [{key: 'Cache-Control', value: 'public, max-age=31536000, immutable'}]},
      // тестовые адреса (*.workers.dev, localhost) закрыты от поисковиков
      {source: '/:path*', missing: [{type: 'host', value: '(www\\.)?colourway\\.uz'}], headers: [{key: 'X-Robots-Tag', value: 'noindex, nofollow'}]}
    ];
  }
};

export default nextConfig;

// локально (`next dev`) даёт доступ к секретам из .dev.vars через getCloudflareContext()
if (process.env.NODE_ENV === 'development') {
  import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
}
