# شركة Azddine — مكتب المبيعات

لوحة واحدة كتجمع كل المواقع اللي فيها المنتجات: مكتب 3D، شاشة كبيرة، تقرير لكل موقع، وموظف مسؤول على كل قناة.

## الملفات

| الملف | شنو فيه |
|---|---|
| `index.html` | الصفحة (RTL، عربية، أول حاجة على الهاتف) |
| `styles.css` | التصميم |
| `app.js` | منطق الصفحة + مكتب 3D (three.js من CDN) |
| `data.json` | **كل البيانات. هذا هو الملف الوحيد اللي كتبدل فيه.** |

## كيفاش تبدل البيانات

1. حل `data.json` فـ GitHub: `https://github.com/azddine037-byte/company/blob/main/data.json`
2. دوس على القلم (Edit)، بدل، ومن بعد «Commit changes».
3. الصفحة كتحدث بوحدها، ولكن GitHub كيخزن الملفات مؤقتا: بدّل و تسنى حتى 10 دقايق باش تشوف التغيير.

### بنية data.json

- `meta` — الشركة، `updated_label` (تاريخ آخر تحديث)، `sales_total`، `sales_today`، `goal` (الهدف).
- `sites[]` — كل موقع: `id`، `name`، `subtitle`، `url`، `status` (`live` | `review` | `blocked` | `building`)، `status_label`، `product_count`، `payout`، `fee`، و`report` فيه `summary` / `done[]` / `waiting` / `next`.
- `products[]` — `name`، `price`، `url`، `mirrors[]` (مواقع أخرى فيها نفس المنتج).
- `employees[]` — `name`، `site_id`، `role`، `status`، `did`، `waiting_on`، `next`.
- `reports[]` — سجل الأيام: `date`، `title`، `sales`، `lines[]` (نوع السطر: `publish` | `block` | `note`).

## قواعد

- ما كاينش أرقام مزيفة: المبيعات 0 حتى تجي أول بيعة.
- الموقع `noindex` (ماشي فجوجل)، وماشي مربوط من أي بلاصة.
