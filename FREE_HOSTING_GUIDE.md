# Ücretsiz Barındırma Değerlendirmesi

## Önemli karar

Bu incelemede, **mevcut FastAPI uygulamasını değiştirmeden** çalıştıran;
ticari şirket sitesine ücretsiz kullanımını açıkça izin veren; kalıcı ve
ücretsiz; kredi kartı/otomatik ücret riski olmayan; HTTPS ve alt alan adı
sağlayan tek bir frontend + backend + Redis kombinasyonunun bütün koşulları
resmî belgelerle doğrulanamadı. Bu nedenle bugün için bir sağlayıcıyı
"ticari üretim için onaylandı" diye seçmiyorum ve yayın başlatmıyorum.

Teknik olarak en yakın aday **Cloudflare Pages (statik Next.js) + ayrı
FastAPI konteyneri + Upstash Redis Free** olsa da, mevcut backend Cloudflare
Python Workers'a doğrudan taşınabilirliği henüz doğrulanmamış bağımlılıklar
(Supabase Python SDK/HTTP istemcisi, bcrypt, Redis istemcisi ve kapsamlı FastAPI
uygulaması) kullanıyor. Python Workers FastAPI/ASGI destekliyor, fakat yalnızca
uyumlu paketleri destekliyor ve en az Python 3.13 istiyor. Mevcut backend
Python sürümü/bağımlılıklarıyla Worker uyumluluğu ayrıca port ve test
gerektirir. Worker free planı da invocation başına 10 ms CPU ve 100.000 istek/
gün ile sınırlıdır. Bu yüzden Docker imajı mevcut container hostlarına geçişi
kolaylaştırır ama Docker'ı destekleyen sınırsız, ücretsiz ve ticari kullanım
açık bir backend sağlayıcısını kendiliğinden yaratmaz.

## Adaylar ve nedenler

| Hizmet | Resmî ücretsiz kapsam / kısıt | Karar |
|---|---|---|
| **Cloudflare Pages** | Ücretsiz planda 500 build/ay, eşzamanlı 1 build, proje başına 100 custom domain ve 25 MiB/site asset sınırı. Statik asset servisinin maliyeti Workers tarifesinde ücretsiz/sınırsız olarak listeleniyor. Next export edilebilir; mevcut UI backend API'sini ayrı HTTPS adresinden çağırır. | **Koşullu frontend adayı.** Ticari kullanım koşulları şirketin somut kullanımına göre ayrıca onaylanmalı. Kendi domaini varsa hosting ücretsiz olabilir; domain satın alma bu hesaba dahil değil. |
| **Cloudflare Workers** | Free: 100.000 invocation/gün, invocation başına 10 ms CPU ve 128 MB memory. Pages Functions bu Workers kotasına dahildir. `workers.dev` adresi mevcut olsa da Cloudflare bunu kişisel/hobi ve iş-kritik olmayan projeler için tanımlar. | Next.js SSR, Workers'ta OpenNext ile teknik olarak destekleniyor; adapter uyumluluğu/3 MiB sıkıştırılmış Free bundle limiti doğrulanmalı. `workers.dev` şirketin üretim sitesi için kullanılmamalı. |
| **Cloudflare Python Workers** | Resmî olarak FastAPI/ASGI desteği var; paketler pure Python/PyEmscripten/Pyodide uyumluluğuna bağlı. Python 3.13+ gerekir. Worker başına limitler normal VM gibi sürekli çalışan process/disk sağlamaz. | Mevcut backend için **hazır değil**: Supabase SDK, bcrypt ve Redis dahil tüm paketlerin uyumluluğu test edilmedi; önemli platform adaptasyonu gerekebilir. |
| **Render Free** | Web servisleri 15 dakika boşta kalınca uykuya girer ve soğuk başlangıç yaklaşık bir dakika sürebilir; dosya sistemi geçicidir. Ücretsiz web instance saatleri workspace başına aylık 750 saat havuzdur. Ücretsiz Postgres 1 GB'dır, 30 gün sonra sona erer. Render Free instance kısıtlarını üretim uygulamaları için kullanmamayı açıkça söyler. | Şirket sitesinin üretim backend'i olarak seçilmedi. |
| **Vercel Hobby** | Ücretsiz limitleri olsa da Hobby planı kişisel/ticari olmayan kullanımla sınırlıdır. | Ticari PANTER sitesi için uygun değil. |
| **Hugging Face Spaces** | Ücretsiz seçenekler statik Space ile sınırlı; genel Docker backend compute ücretsiz değil. Ücretsiz CPU disk kalıcı değil. | FastAPI üretim API'si için uygun değil. |
| **Koyeb** | İncelenen resmî fiyatlandırma sayfasında devamlı, ticari, ücretsiz compute kotası ve ödeme şartı teyit edilemedi. | Şartlar sağlayıcıdan teyit edilmeden seçilmedi. |
| **Netlify** | Next.js adapter desteği ve ücretsiz kredi modeli var; incelenen resmî fiyat sayfası ticari kullanım ve bu kullanım için kart/limit davranışını kesinleştirmedi. | Kesin ücretsiz-ticari uyum doğrulanmadığından seçilmedi. |
| **Railway / Fly.io** | Kalıcı sıfır maliyetli uygun hosting doğrulanmadı; Railway Free limitleri custom domain gereksinimine de uygun değil. | Seçilmedi. |

### Cloudflare rate-limit binding

Cloudflare Worker içinde Redis olmadan rate limit binding kullanılabilir.
Binding limitleri **Cloudflare lokasyonu başına** uygular ve sonunda tutarlıdır;
katı global kota/faturalama sayacı değildir. Ayrıca mevcut API doğrudan FastAPI
container ise bu binding'i backend'e kendiliğinden eklemez. Cloudflare önünde
Worker proxy ve deployment değişikliği gerektirir.

### Redis adayı: Upstash Free

Upstash'ın resmî fiyat/SSS sayfası Free tier için **250 MB ve ayda 500.000
komut** bildiriyor. Mevcut FastAPI limiteri Redis protokolü kullanır (`EVAL`,
`INCR`, `PEXPIRE`, `PTTL`) ve `rediss://` TLS URL kabul eder; Upstash Redis
endpoint'i Redis-compatible TLS bağlantısı sunar. Ücretsiz kota üretim
trafiği için garanti/SLA değildir. Kullanım sınırı ve kredi kartı eklenmesi
konusundaki güncel hesap şartları kayıt sırasında tekrar kontrol edilmelidir.
**Kredi kartı eklemeyin**: sağlayıcının belgelerine göre kart eklemek pay-as-you-go
planına yükseltebilir. Hesapsız geçici veritabanı üç gün sonra silinir; bunu
üretim için kullanmayın. Ücretsiz kota bitiminde limiter backend'de fail-closed
olup `503` döner; production'da Redis yoksa backend başlamaz. Servis hesabı
oluşturulmadı ve URL/credential alınmadı.

Cloudflare binding'i yerine Upstash, hâlihazırdaki `redis.asyncio` koduna daha
az değişiklik gerektiren geçiş yoludur. Tam olarak sağlayıcı hesabında, gerçek
credential ile bağlanma bu görevde test edilmedi; yalnızca izole Redis stub
testleri vardır.

## Supabase Free ve mevcut canlı proje

Projeye canlı, salt-okunur bağlantı yapıldı:

- PostgreSQL bağlantısı `SUPABASE_DB_URL` üzerinden TLS `require` ile başarılı.
- 18 beklenen PANTER tablosu bulundu; hepsinde RLS açıktı.
- `pantercv` bucket var ve `public=false` idi.
- `storage.objects` RLS açık ama tabloya `anon`/`authenticated` SELECT grant'ı
  bulunuyor; incelenen `storage.objects` için hiç policy yoktu. RLS nedeniyle
  bu rollerin satır erişimi yok. `service_role` RLS bypass yetkili olarak
  çalışıyor; bucket public yapılmadı.
- Ölçülen database boyutu yaklaşık 11.9 MB idi; Supabase dashboard faturalama
  metriklerinin yerine geçmez. `pantercv` object metadata sorgusu 0 byte
  döndürdü.
- Önemli açık nokta: 18 tablonun tamamında `anon` ve `authenticated` rollerine
  PostgreSQL seviyesinde `SELECT` grant'ı var. RLS etkin olsa da bu gereksiz
  grant'ları kapatmak için `002_restrict_panter_client_grants.sql` hazırdır.
  Migration **uygulanmadı**; canlı izin değişikliğinden önce kullanıcı onayı
  gerekir. Salt-okunur kontrol dışında canlı veri okunmadı/yazılmadı.

Supabase Free resmî tabloda proje başına 500 MB database, 1 GB Storage, 5 GB
egress, 5 GB cached egress ve 50.000 MAU listeliyor. Bir hafta hareketsiz kalan
ücretsiz proje duraklatılabilir; günlük yedek Free planda dahil değil. Bu
duraklama ve kota sınırları nedeniyle sürekli erişilebilirlik garantisi yoktur.
Storage kotası CV'ler ile birlikte aynı projedeki diğer dosyaları da kapsar.

## Lokal statik frontend hazırlığı

Cloudflare Pages'in statik frontend adayı için `NEXT_OUTPUT_MODE=export` desteği
hazırlandı. Next.js API URL'si derleme zamanında açıkça HTTPS olarak verilir:

```powershell
Set-Location .\security-website
$env:NEXT_OUTPUT_MODE = "export"
$env:NEXT_PUBLIC_PANTER_API_URL = "https://api.company.example/api"
npm run build
```

`api.company.example` sadece örnek yer tutucudur; gerçek domain belirlenmedi.
Gerçek API URL'si yokken üretim build'i yapılmamalı. Çıktı `security-website\out`
olur. Build, deploy etmez.

Dashboard'da Pages projesi oluşturma ve kodu internete açma işlemleri kullanıcı
onayı olmadan yapılmayacak. Pages dashboard build ayarlarında root directory
`security-website`, build command `npm run build`, output directory `out`,
`NEXT_OUTPUT_MODE=export` ve gerçek `NEXT_PUBLIC_PANTER_API_URL` build
environment değişkeni verilmelidir. Gerçek backend ve Redis'e ticari ücretsiz
uygunluğu ayrıca doğrulanmadan siteyi yayınlamayın.

## Kaynaklar (resmî/sağlayıcı belgeleri)

- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Cloudflare Pages Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [OpenNext Cloudflare supported Next.js and bundle size](https://opennext.js.org/cloudflare)
- [Cloudflare Python Workers packages](https://developers.cloudflare.com/workers/languages/python/packages/)
- [Cloudflare FastAPI/ASGI](https://developers.cloudflare.com/workers/languages/python/packages/fastapi/)
- [Cloudflare rate-limit binding and accuracy](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- [`workers.dev` intended usage](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
- [Render Free service limitations](https://render.com/docs/free)
- [Vercel Hobby terms/usage](https://vercel.com/docs/plans/hobby)
- [Hugging Face Spaces overview](https://huggingface.co/docs/hub/spaces-overview)
- [Koyeb pricing](https://www.koyeb.com/pricing)
- [Netlify pricing](https://www.netlify.com/pricing/)
- [Upstash Redis pricing/FAQ](https://upstash.com/pricing/redis)
- [Supabase pricing and quotas](https://supabase.com/pricing)
