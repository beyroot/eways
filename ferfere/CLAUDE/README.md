# فرفره · نسخه Claude

پوشهٔ کار Claude روی بازطراحی B2C فرفره (ferfere.com). کار ابزارهای دیگر در پوشه‌های جدا می‌ماند.

- `docs/deep-dive.md` بررسی فنی، محصولی و UX سایت فعلی
- `docs/design-system.md` رنگ، تایپ، فریم و حرکت
- `prototype/index.html` نسخهٔ اصلی صفحه اصلی (HTML/CSS/JS بدون فریم‌ورک)
- `prototype/festival.html` نسخهٔ جشنوارهٔ فروش یلدا و کریسمس (تم شب، برف، فال حافظ، هدیه بر اساس بودجه)
- `deploy/` تنظیمات Cloudflare Worker برای انتشار هر دو نسخه
- `tools/` پروکسی فقط‌خواندنی داده زنده و همگام‌سازی snapshot

## اجرا روی لپ‌تاپ (Windows، Node 18+)

```sh
git fetch origin claude/ferfere-b2c-redesign
git switch claude/ferfere-b2c-redesign
cd ferfere/CLAUDE
node tools/serve.mjs
```

بعد `http://localhost:5173` (نسخهٔ اصلی) و `http://localhost:5173/festival` (جشنواره) را باز کن. سرور قیمت‌ها و کالاها را هر ۵ دقیقه از ferfere.com می‌خواند (فقط GET، همان درخواست‌هایی که صفحه اصلی فرفره می‌زند).
اگر سرور در دسترس نباشد، صفحه از `prototype/data/snapshot.js` استفاده می‌کند و برچسب «قیمت‌های ثبت‌شده» نشان می‌دهد.

به‌روزرسانی snapshot:

```sh
node tools/sync.mjs
```

## چرا پروکسی؟

ferfere.com هدر CORS ندارد، پس صفحه‌ای روی دامنهٔ دیگر نمی‌تواند مستقیم قیمت‌ها را بخواند. در نسخهٔ نهایی بهتر است همین صفحه داخل خود nopCommerce (به‌عنوان تم) ساخته شود یا از Web API آن استفاده شود.

## محدودیت‌ها

- عکس کالاها از ferfere.com خوانده می‌شوند و فقط از داخل ایران باز می‌شوند؛ اگر باز نشوند آیکون جایگزین نشان داده می‌شود.
- تعطیلات رسمی در شمارش معکوس ارسال همان‌روز لحاظ نشده است.
- پارسر کاروسل روی ساختار HTML دیده‌شده در ۲۰ دسامبر ۲۰۲۶ نوشته شده؛ اگر قالب سایت عوض شود، `tools/ferfere-feed.mjs` باید به‌روز شود.

## انتشار روی Cloudflare (روی لپ‌تاپ)

```sh
cd ferfere/CLAUDE/deploy
npx wrangler login
npx wrangler deploy
```

- `wrangler login` مرورگر را باز می‌کند؛ با حساب Cloudflare خودت وارد شو و اجازه بده.
- خروجی آدرس `https://ferfere-prototype.<زیردامنه‌ات>.workers.dev` را می‌دهد.
- مسیرها: `/` نسخهٔ اصلی، `/festival` جشنواره (`/yalda` و `/christmas` هم به جشنواره می‌روند).
- `/api/live` قیمت‌ها را از ferfere.com می‌خواند. اگر ferfere.com به سرورهای Cloudflare جواب ندهد، صفحه خودکار snapshot را نشان می‌دهد.
- برای نشاندن روی آدرس اصلی (مثلاً `ferfere.com/new`) دامنهٔ ferfere.com باید در همان حساب Cloudflare باشد و یک Route به این Worker اضافه شود. این کار به DNS سایت فعلی دست می‌زند؛ جدا تصمیم بگیر.
