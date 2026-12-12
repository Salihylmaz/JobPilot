![CI](https://github.com/Salihylmaz/JobPilot/actions/workflows/ci.yml/badge.svg)

# JobPilot

İş başvurularını takip eden, ilan metinlerini ve gelen e-postaları LLM ile analiz etmeyi hedefleyen bir asistan. Kuyruk tabanlı mimari ile geliştiriliyor.

> Durum: geliştirme aşamasında. Şu an hazır olan kısım backend'in çekirdeği (kimlik doğrulama ve başvuru yönetimi).

## Mevcut özellikler

- Kullanıcı kaydı ve girişi (JWT, giriş denemelerine hız sınırı)
- Başvuru CRUD: oluşturma, listeleme, güncelleme, silme
- Kullanıcılar yalnızca kendi kayıtlarına erişir (IDOR koruması, testle doğrulanıyor)
- Zod ile ortam değişkeni ve istek doğrulama
- Otomatik testler (Vitest + Supertest) ve GitHub Actions CI

## Planlanan

- İlan analizi akışı (gereksinim çıkarma, CV eşleştirme)
- E-posta sınıflandırma (ret / mülakat daveti / bilgi isteği)
- BullMQ ile kuyruk ve worker'lar
- Maliyete göre model yönlendirme, değerlendirme seti
- React arayüzü

## Teknolojiler

TypeScript, Node.js, Express, PostgreSQL, Drizzle ORM, Zod, Redis + BullMQ (planlanan), Vitest, Docker, GitHub Actions

## Kurulum

Gereksinimler: Node.js 22, Docker

```bash
git clone https://github.com/Salihylmaz/JobPilot.git
cd JobPilot/backend
npm install
cp .env.example .env     # değerleri doldur
```

Windows PowerShell'de `cp` yerine `Copy-Item .env.example .env` kullan.

`.env` içindeki zorunlu değişkenler: `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET` (en az 32 karakter). Gerçek değerleri repoya koyma.

Veritabanını başlat ve tabloları oluştur:

```bash
docker compose up -d
npx drizzle-kit migrate
```

Geliştirme sunucusu:

```bash
npm run dev
```

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Sunucuyu izleme modunda başlatır |
| `npm run typecheck` | TypeScript tip kontrolü |
| `npm test` | Testleri çalıştırır (`jobpilot_test` veritabanı gerekir) |
| `npm run build` | Derleme |

## Testler

Testler geliştirme verisini silmesin diye ayrı bir `jobpilot_test` veritabanında çalışır ve başka bir veritabanında çalışmayı reddeder. Test veritabanını oluşturmak için:

```bash
docker exec -it jobpilot-postgres psql -U jobpilot -d jobpilot -c "CREATE DATABASE jobpilot_test;"
```

Sonra `DATABASE_URL`'i test veritabanına çevirip `npx drizzle-kit migrate` çalıştır.