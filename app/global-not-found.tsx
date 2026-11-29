import type {Metadata} from 'next';

export const metadata: Metadata = {title: '404 — Colour Way Design', robots: {index: false}};

export default function GlobalNotFound() {
  return (
    <html lang="ru">
      <head>
        <link rel="stylesheet" href="/fonts.css" />
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <main className="band" style={{paddingTop: 160, minHeight: '70vh'}}>
          <div className="wrap">
            <h1>404</h1>
            <p className="lead" style={{margin: '16px 0 28px'}}>Страница не найдена · Sahifa topilmadi · Page not found</p>
            <a className="btn btn-y" href="/">Colour Way Design</a>
          </div>
        </main>
      </body>
    </html>
  );
}
