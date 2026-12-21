# همکف ۵۱۰ و پیش‌نمایش خرده‌فروشی

ورودی نقشه `/?warehouse=510`، نمای نزدیک `/?warehouse=510&zone=pickup`، جایگزین `/building?mode=accessible` و مسیرها در `/pickup/` و `/network/?node=pickup` هستند. ابعاد نما و داخل شماتیک‌اند. طبقات و داده‌های BPMN تغییر نمی‌کنند. ماژول groundVolumes در site/assets/pickup-marker.js در هر دو نما استفاده می‌شود. اتصال به مسیرهای موجود فقط در رابط است.

مرجع فرفره شاخهٔ ادغام‌شده در main در ferfere/CLAUDE/prototype است. نسخهٔ مستقل Pages از تصاویر محلی و نمونهٔ ثبت‌شدهٔ ۲۰ دسامبر ۲۰۲۶ استفاده می‌کند. هیچ سرویس برخط، عملیات سفارش یا پرداخت ندارد. به‌جای اجرای Worker یا ابزار دریافت، دستورهای زیر را در ریشه اجرا کنید.

```sh
python3 -m unittest discover -s tests
python3 tests/pickup_browser.py http://localhost:8080/
python3 tests/ground_browser.py
python3 build.py
python3 build_ferfere.py
```

دو آزمون مرورگری به Playwright و Chromium نیاز دارند و با گزینهٔ --browser مسیر مرورگر را می‌گیرند. رهگیری محلی از روی فایل‌ها انجام می‌شود. هدایت واقعی /yalda و /yalda/ به /festival، وضعیت HTTPS، هش اسناد و پیوندهای دوطرفه را روی خروجی Cloudflare نیز بررسی کنید. فقط dist/eways-site.zip برای ایویز و dist/ferfere-review.zip برای پروژهٔ جداگانهٔ فرفره هستند. قبل از انتشار، دامنه و نسخهٔ جاری را تأیید کنید. بازگشت از بخش Deployments همان پروژه با انتخاب نسخهٔ پایدار پیشین انجام می‌شود. هیچ‌یک از پوشه‌های شواهد، سند مدیریتی یا عکس‌های مرجع جزء خروجی نیستند.
