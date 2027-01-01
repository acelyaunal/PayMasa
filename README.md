# PayMasa

PayMasa, kafe ve restoranlarda masa hesaplarını yönetmek için geliştirilmiş bir web uygulamasıdır. İşletme ekibi siparişleri masaya ekler. Misafirler QR kodu okutarak veya NFC etiketine dokunarak hesabı açar, kendi ürünlerini seçer ve paylarına düşen tutarı görür.

[Kurulum](#kurulum) · [Demo senaryosu](#demo-senaryosu) · [Ekranlar](#ekranlar) · [Geliştirme](#geliştirme)

![PayMasa ana sayfasında yönetim paneli ve örnek masa bağlantıları](docs/screenshots/ana-sayfa.png)

> **Demo sürümü** — Ödeme işlemleri yalnızca yerel veritabanına kaydedilir. Gerçek para tahsil edilmez. Yönetim panelinde oturum açma zorunluluğu yoktur.

## Kurulum

Proje Node.js 22 ve npm ile çalışır. SQLite için ayrı bir veritabanı sunucusu gerekmez.

İlk kurulumda proje dizininde aşağıdaki komutları çalıştırın. Komutlar macOS ve Linux içindir.

```bash
cp -n .env.example .env
npm ci
npm run prisma:generate
touch prisma/dev.db
npx prisma migrate deploy
npm run seed
npm run dev
```

[PayMasa’yı Türkçe açın](http://localhost:3000/tr) veya [İngilizce arayüze geçin](http://localhost:3000/en). Sonraki başlatmalarda yalnızca `npm run dev` yeterlidir.

Yerel kurulumda `.env` dosyasındaki `DATABASE_URL="file:./dev.db"` ayarı, `prisma/dev.db` dosyasını kullanır. Demo için Clerk anahtarları gerekmez.

> **Veri kaybı uyarısı** — `npm run seed` komutu Demo Cafe’nin mevcut ödemelerini, siparişlerini, menüsünü ve masalarını siler. Ardından beş boş masa (`DEMO-T1`–`DEMO-T5`) ve İçecekler kategorisinde iki ürün oluşturur. Bu komutu ilk kurulumda veya demoyu sıfırlamak istediğinizde kullanın.

## Demo senaryosu

Ekran görüntülerindeki **310 TL** tutarındaki hesabı oluşturmak ve iki kişi arasında paylaşmak için şu adımları izleyin.

1. [Açık hesaplar](http://localhost:3000/tr/admin/orders) sayfasında **Masa 1**’i seçin. Aktif ürünlerden **kahve**ye iki kez, **cola**ya üç kez tıklayın. İki kahve 160 TL, üç kola 150 TL tutar.
2. [Yönetim panelinde](http://localhost:3000/tr/admin/dashboard) bir dolu masa, dört boş masa ve ödeme bekleyen bir sipariş olduğunu kontrol edin.
3. [Masa 1 hesabını](http://localhost:3000/tr/table/DEMO-T1) açın. **+** düğmeleriyle bir kahve ve bir kola seçin. İlk kişinin payı **130 TL** olur.
4. Demo ödemesini onaylayın. Masada bir kahve ve iki kola için **180 TL** kalır. [Ödemeler](http://localhost:3000/tr/admin/payments) sayfasından ilk işlemi kontrol edin.
5. Kalan ürünleri seçip ikinci demo ödemesini tamamlayın. Hesap kapanır ve masa yeniden boş görünür.

## Ekranlar

### Yönetim paneli

Kartlar masa doluluğunu, açık siparişleri ve ödeme toplamlarını gösterir. Ayrıntıları görmek için ilgili karta tıklayın.

![Demo Cafe yönetim panelinde beş masadan biri dolu ve bir sipariş ödeme bekliyor](docs/screenshots/yonetim-paneli.png)

### Açık hesaplar

Soldan masayı seçin, sağdan ürün ekleyin. Aynı ürünü tekrar seçtiğinizde adedi artar. Ortadaki hesapta birim fiyatı, satır tutarını ve genel toplamı görebilirsiniz.

![Masa 1 hesabında iki kahve ve üç kola için toplam 310 TL görünüyor](docs/screenshots/acik-hesaplar.png)

### Mobil masa hesabı

Misafirler kalan ürün adetlerini görür ve kendi paylarını ürün bazında seçer. Seçilen ürünlerin tutarı ekranın altındaki **Hesabı böl** alanında görünür.

<p align="center">
  <img src="docs/screenshots/masa-hesabi.png" width="360" alt="Masa 1 mobil hesabında ürün adetleri, 310 TL toplam ve hesabı bölme alanı">
</p>

### Masa ve menü yönetimi

- [Masalar](http://localhost:3000/tr/admin/tables) ekranında masa ekleyebilir, müşteri bağlantısını kopyalayabilir ve masanın QR kodunu görüntüleyebilirsiniz. Aynı bağlantıyı NFC etiketine de yazabilirsiniz.
- [Menü](http://localhost:3000/tr/admin/menu) ekranında kategori ve ürün ekleyebilir, ürünleri aktif veya pasif hâle getirebilirsiniz.

Telefondan denemek için telefonun erişebildiği bir adres kullanın. QR kodundaki `localhost` adresi telefonda açıldığında geliştirme bilgisayarını değil, telefonun kendisini gösterir.

## Geliştirme

| Katman | Teknolojiler |
| --- | --- |
| Uygulama | Next.js 16 App Router, React 19, TypeScript |
| Arayüz | Tailwind CSS 4, Lucide, DM Sans, Fraunces |
| Veri | Prisma ORM 6, SQLite |
| Dil ve QR kodları | next-intl, qrcode.react |

| Komut | İşlev |
| --- | --- |
| `npm run dev` | Geliştirme sunucusunu başlatır. |
| `npm run lint` | ESLint kontrollerini çalıştırır. |
| `npx tsc --noEmit` | Dosya üretmeden TypeScript türlerini kontrol eder. |
| `npm run prisma:migrate` | Geliştirme sırasında şema değişiklikleri için migration oluşturur ve uygular. |
| `npm run build` | Uygulamayı derler. |
| `npm start` | Derlenmiş uygulamayı başlatır. |

Veri modelini [Prisma şemasında](prisma/schema.prisma), başlangıç verilerini [demo betiğinde](prisma/seed.mjs) inceleyebilirsiniz. Türkçe ve İngilizce metinler [messages](messages) dizininde ve [arayüz sözlüğünde](src/lib/i18n.ts) bulunur.

Bu sürüm tek bir demo işletmesiyle çalışır. Canlı ödeme, POS bağlantısı ve birden fazla işletme için kayıt akışı henüz yoktur.
