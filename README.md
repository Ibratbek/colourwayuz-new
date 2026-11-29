# Colour Way Design — Next.js (Cloudflare)

Bu `new/` saytining Next.js'ga ko'chirilgan versiyasi. UI aynan bir xil: HTML, CSS va JS o'zgarmagan.

## Nima o'zgardi

| | `new/` (eski) | `next/` (yangi) |
|---|---|---|
| Sahifa manzillari | `/#vyveski`, `/?lang=uz` | `/vyveski-i-obemnye-bukvy/`, `/uz/...`, `/en/...` |
| title / description | brauzerda JS orqali | serverda, har sahifaning o'zi uchun (Google ko'radi) |
| hreflang, canonical | faqat bosh sahifa | har bir sahifada |
| sitemap.xml | 3 ta manzil | 51 ta manzil (17 sahifa × 3 til) |
| Arizalar → Telegram | `server/worker.mjs` | `app/api/*` (o'sha kod: `lib/leads.mjs`) |

Eski `#hash` havolalar (`/#zakaz`, `/#vyveski`) avvalgidek ishlaydi. `?lang=uz` havolasi `/uz/` ga yo'naltiriladi.

## Tuzilma

| Fayl | Nima |
|---|---|
| `app/(ru)`, `app/(uz)/uz`, `app/(en)/en` | har til uchun sahifalar (oldindan tayyorlanadi, SSG) |
| `app/api/leads`, `custom-orders`, `feedback`, `telegram/webhook` | arizalarni qabul qilish → Telegram (+ crmline) |
| `lib/site.tsx` | `<head>`, SEO, sahifa qobig'i |
| `lib/leads.mjs` | Telegram'ga yuborish, antispam, tekshiruvlar |
| `lib/legacy/` | `new/index.html` dan avtomatik olinadi, qo'lda o'zgartirmang |
| `public/` | CSS, JS, rasm, shriftlar (`new/` dan avtomatik ko'chiriladi) |
| `scripts/sync-legacy.mjs` | `new/` → `public/` + `lib/legacy/` |

**`new/` da biror narsa o'zgartirsangiz** (matn, CSS, rasm):
```
npm run sync
```

## Ishga tushirish

```
npm install
cp .dev.vars.example .dev.vars     # token va chat ID'ni yozing
npm run preview                    # Cloudflare muhitida, http://localhost:8787
```
`npm run dev` ham ishlaydi (tezroq, lekin Cloudflare emas).

## Cloudflare'ga joylash

```
npx wrangler login
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npm run deploy
```
Keyin Cloudflare panelida Worker `colourway-site` → **Settings → Domains & Routes** → `colourway.uz` ni ulang.

**GitHub orqali avtomatik deploy (Workers Builds):** Build command — `npm run build`, Deploy command — `npx wrangler deploy`. `npm run build` OpenNext build'ni bajaradi (Next.js'ning o'zini `npm run build:next` yig'adi). Token va chat ID: Worker → **Settings → Variables and Secrets**.

Ixtiyoriy kalitlar: `TELEGRAM_FEEDBACK_CHAT_ID` (shikoyatlar alohida chatga), `TELEGRAM_WEBHOOK_SECRET` ("Ishga olish / Yopish" tugmalari).

**CRM:** ariza va buyurtmalar Telegram'dan keyin eski saytdagidek **crmline** ga ham yuboriladi (manzil `lib/leads.mjs` da). Almashtirish yoki o'chirish uchun `CRMLINE_FORM_SLUG` kaliti: bo'sh qiymat (`""`) o'chiradi. Natija terminalda / Cloudflare loglarida `[crm] crmline: отправлено` ko'rinishida chiqadi.

## Keyingi bosqich (2-bosqich)

Hozir sahifa ichidagi UI'ni avvalgidek `public/app.js` yasaydi. Keyingi qadam — bo'limlarni birma-bir React komponentlarga o'tkazish (sarlavha, xizmat sahifalari, "Biz haqimizda") va havolalarni `#hash` dan haqiqiy manzillarga o'tkazish. Konstruktor (`order.js`) eng oxirida o'tkaziladi.
