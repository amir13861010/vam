
## ۱) کلون پروژه

```bash
git clone <repo-url> Vam
cd Vam
```

## ۲) راه‌اندازی بک‌اند (Laravel)

```bash
cd backend

# نصب پکیج‌ها
composer install

# کپی فایل محیط
cp .env.example .env
php artisan key:generate

# تنظیم دیتابیس در .env
#   DB_DATABASE=vam
#   DB_USERNAME=root
#   DB_PASSWORD=your_password
# سپس ساخت دیتابیس:
#   mysql -u root -p -e "CREATE DATABASE vam CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# اجرای مایگریشن‌ها + سید داده اولیه (۱ ادمین + ۱ نماینده + ۲ وام)
php artisan migrate:fresh --seed

# ایجاد لینک storage (برای فایل‌های آپلودی)
php artisan storage:link

# اجرای سرور بک‌اند روی پورت 8000
php artisan serve --port=8000
```

## ۳) راه‌اندازی فرانت‌اند (Next.js)

```bash
cd ../frontend

# نصب پکیج‌ها
npm install

# اجرای سرور توسعه روی پورت 3000
npm run dev
```

فرانت‌اند به‌صورت خودکار `/api/*` و `/storage/*` را به `http://127.0.0.1:8000` پروکسی می‌کند (تنظیم در `next.config.ts`).
در صورت تغییر آدرس بک‌اند، متغیر `BACKEND_URL` را تنظیم کنید:

```bash
BACKEND_URL=http://127.0.0.1:8000 npm run dev
```

## ۴) ورود

| نقش | مسیر | اطلاعات |
|------|------|---------|
| ادمین | `http://localhost:3000/admin` | `admin@vam.test` / `admin12345` |
| نماینده | `http://localhost:3000` | شماره `09120000001` (کد تایید در حالت تست نمایش داده می‌شود) |

## ۵) بیلد production (اختیاری)

```bash
# فرانت‌اند
cd frontend
npm run build
npm run start   # روی پورت 3000

