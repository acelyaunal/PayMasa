# PayMasa

PayMasa, kafe ve restoran müşterilerinin masadaki QR veya NFC etiketi okutarak hesaplarını görüntüleyebilmesi için hazırlanmış SaaS proje iskeletidir. Bu aşamada ödeme entegrasyonu yoktur; yapı ileride manuel ödeme kayıtları, Iyzico veya PayTR gibi sağlayıcılar için genişletilecek şekilde tasarlanmıştır.

## Teknolojiler

- Next.js App Router
- TypeScript
- Tailwind CSS
- next-intl ile TR/EN dil desteği
- Prisma ORM
- PostgreSQL
- Clerk Auth için hazır mimari
- Vercel uyumlu yapı

## Başlangıç

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run dev
```

Uygulama varsayılan olarak `http://localhost:3000/tr` adresine yönlenir.

## Önemli Rotalar

- `/tr/admin/dashboard`
- `/tr/admin/tables`
- `/tr/admin/menu`
- `/tr/admin/orders`
- `/tr/admin/payments`
- `/tr/admin/settings`
- `/tr/table/A1`
- `/en/table/A1`

## Veritabanı

Prisma şeması `prisma/schema.prisma` içindedir. İlk yerel migration için PostgreSQL bağlantısını `.env` dosyasındaki `DATABASE_URL` ile ayarladıktan sonra:

```bash
npm run prisma:migrate
```

## Notlar

- Gerçek ödeme entegrasyonu henüz eklenmedi.
- Clerk anahtarları `.env` içine eklendiğinde `src/lib/auth.ts` üzerinden auth katmanı genişletilebilir.
- Admin ve müşteri ekranları şu anda temiz placeholder UI sağlar.
