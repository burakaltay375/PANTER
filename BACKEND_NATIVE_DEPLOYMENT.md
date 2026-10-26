# Docker olmadan backend dağıtımı

26 Ekim 2026. Bu ek, önceki frontend geçişini tekrar etmeden yalnızca Python hosting yapılandırmasını tamamlar. Mevcut endpoint, uygulama mantığı, Supabase entegrasyonu ve Docker dosyaları korunmuştur. Hiçbir hesap veya hizmet oluşturulmadı; dağıtım yapılmadı.

## Hazır yapılandırma

Proje kökündeki `render.yaml`, Render native Python çalışma ortamını kullanır. `.python-version`, mevcut Dockerfile ile aynı Python 3.12 serisini seçer; Render bu serinin güncel yama sürümünü kullanır. Mevcut `backend/requirements.txt` değişmeden kurulur. Tek Uvicorn süreci `server:app` uygulamasını platformun PORT değerinde açar. Yeni endpoint eklenmez; `/api` yolları korunur.

Blueprint yalnızca Free web servisi tanımlar. Otomatik commit dağıtımı kapalıdır; ancak Blueprint'i panelden ilk kez uygulamak ilk dağıtımı başlatır. Dosyayı hazırlamak yayınlama değildir. Ücretli disk, veritabanı veya Redis kaynağı tanımlanmamıştır.

## Kullanıcının yayın sırasında gireceği değerler

- `SUPABASE_URL`, `SUPABASE_SECRET_KEY`: mevcut projenin backend bilgileri. Anahtarları frontend'e koymayın.
- `JWT_SECRET`: mevcut en az 32 karakterlik değeri koruyun; değiştirmek oturumları geçersiz kılar.
- `SYSTEM_ADMIN_EMAIL`: mevcut yönetici e-postası. Başlangıç kodu hesap oluşturmaz.
- `CORS_ORIGINS`: virgülle ayrılmış gerçek HTTPS site origin'leri; örneğin `https://SITE.pages.dev,https://www.DOMAIN.example`. Yol, `/api` veya wildcard eklemeyin.
- `RATE_LIMIT_REDIS_URL`: gerçek `rediss://USER:PASSWORD@HOST:PORT/0` bağlantısı. REST URL/token bu alana uygun değildir; özel karakterli kullanıcı/parola URL-encode edilmelidir.
- `TRUSTED_PROXY_IPS`: uygulamaya doğrudan bağlanan hosting proxy'lerinin doğrulanmış IP/CIDR listesi. Render çıkış IP'leri bu liste değildir. `0.0.0.0/0`, `::/0` veya tahmini ağlar kullanmayın. Hosting desteğinden gerçek giriş proxy ağlarını doğrulayın. Boş bırakılırsa istekler proxy IP'sinde birleşip ortak kotaya takılabilir; doğru istemci IP'si doğrulanmadan üretime hazır sayılmaz.
- `CV_BUCKET`: mevcut bucket farklıysa `pantercv` değerini mevcut adla değiştirin. Bucket oluşturulmaz.

`APP_ENV=production` yapılandırmada sabittir. `SUPABASE_DB_URL` çalışan API için gerekli değildir. Mevcut yerel `.env` dosyası ve yedek klasörler depoya yüklenmemelidir. Render'da ayrıca PYTHON_VERSION ayarlıysa `.python-version` değerini geçersiz kılar; aynı 3.12 serisinden tam sürüm kullanın veya bu override'ı kaldırın.

## Redis gereksinimi

`backend/server.py` üretimde Redis olmadan başlamayı açıkça reddeder. Redis yalnızca merkezi istek sınırlayıcı olarak kullanılır; ana uygulama verileri Supabase'dedir. Geliştirmede bulunan bellek içi fallback, üretimde kullanılmaz. Gereken özellikler: TLS üzerinden Redis protokolü, kullanıcı/parola doğrulama, PING, EVAL/Lua, INCR, PEXPIRE ve PTTL. Native Python host Redis'e dışarı doğru TCP/TLS bağlantısı kurabilmelidir. Kodun bağlantı ve komut zaman aşımı 3 saniyedir; Redis'i yakın bölgede seçin.

Upstash Redis Free teknik adaydır: 256 MB, ayda 500.000 komut ve 10 GB bant genişliği. Komut kotası HTTP istek sayısıyla aynı değildir. Lua ve Redis TCP protokolü desteklenir; gerçek hesap bağlantısı bu çalışmada denenmedi. Kart eklemek sağlayıcının belgesine göre pay-as-you-go geçişi yapar; ücretsiz kalmak için ücretli plana geçmeyin. Üç günlük geçici anonim veritabanını kalıcı API için kullanmayın. Redis başlangıçta erişilemezse uygulama açılmaz; çalışma sırasında hatalarda korunan endpoint'ler 503 verir. Verilerin silinmesi rate-limit sayaçlarını sıfırlar.

## Cloudflare ve ücretsiz hosting sınırı

Cloudflare Python Workers FastAPI destekler; bu, mevcut uygulamanın doğrudan taşınabilir olduğu anlamına gelmez. Bu uygulama `threading.Lock`, Supabase/CV işlemleri için `run_in_threadpool` ve Redis Python istemcisi kullanır. Python Workers standart kütüphane kısıtları ve farklı giriş noktası nedeniyle mevcut haliyle hedef değildir. KV, D1 veya Worker rate-limit binding'i mevcut Redis istemcisinin doğrudan yerine geçmez; bunlara geçiş kod değişikliği gerektirir.

Hazırlanan düzen: mevcut Cloudflare Pages frontend + ayrı native Python API + TLS Redis + mevcut Supabase. Render Free, 15 dakika hareketsizlikten sonra uyur; tekrar açılış yaklaşık bir dakika sürebilir. Workspace başına aylık 750 ücretsiz instance saati vardır; dosya sistemi geçicidir. Sağlayıcı Free planı üretim için önermiyor. Dolayısıyla bu dosya ücretsiz deneme dağıtımına uygundur, kesintisiz ticari üretim garantisi değildir. Bant genişliği/build aşımında ödeme yöntemi varsa ek ücret oluşabilir; hesap limitleri ve ödeme ayarlarını yayın öncesinde kontrol edin. Bu görev hiçbir abonelik başlatmaz.

CV dosyaları mevcut kodda Supabase Storage'a gider; kalıcı yerel disk eklenmez. Mevcut bucket/tablo/izinleri kullanıcı yönetir. Canlı veri veya migration işlemi yapılmaz.

## Daha sonra manuel yayınlama

1. Bu proje kökündeki yapılandırma ve backend kaynaklarını bağlı depoda bulundurun; gizli dosyaları/yedekleri eklemeyin. Render Blueprint yolunu `render.yaml` seçin; hizmet planının Free olduğunu doğrulayın.
2. Yukarıdaki ortam değişkenlerini Render'ın gizli değer alanlarına girin. Mevcut Supabase değerlerini kullanın ve TLS Redis bağlantısını sağlayın.
3. Blueprint'i yalnızca yayınlamaya hazır olduğunuzda uygulayın. `/openapi.json` kontrolü uygulamanın HTTP cevap verdiğini gösterir; sürekli Redis/Supabase erişimini doğrulamaz.
4. Gerçek kullanıcı IP'sini ve güvenilir proxy ağlarını doğrulayın. Başlatma komutunda `--no-proxy-headers` bulunur: IP çözümlemesini mevcut uygulama kendi güven listesiyle yapar; Uvicorn aynı başlığı ikinci kez işlemez.
5. Pages'in mevcut `NEXT_PUBLIC_PANTER_API_URL` build değişkenini gerçek `https://API-HOST/api` adresine ayarlayın. Bu değer derleme zamanındadır; gerçek API adresi değişirse sonraki frontend yayını için yeniden derleme gerekir. Bu çalışmada frontend derlemesi tekrarlanmadı.
6. Yayın sonrası CORS, giriş, form, CV ve Redis hata davranışlarını gerçek ortamda doğrulayın. Henüz canlı doğrulama yapılmadı.

## Docker olmadan yerel PowerShell komutları

Aşağıdakiler çalıştırılmadı; kullanıcının daha sonraki manuel başlatması içindir. Proje kökünden:

```powershell
Set-Location .\backend
py -3.12 -m venv .venv-native
.\.venv-native\Scripts\python.exe -m pip install -r requirements.txt
# Mevcut backend/.env korunur. Üretim için gerekli değişkenleri önce ayarlayın.
.\.venv-native\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000 --workers 1 --no-proxy-headers
```

Diğer native Python sağlayıcılarında da `backend` çalışma klasörü, requirements kurulumu ve aynı Uvicorn komutu kullanılabilir. Yönetilen HTTPS, ortam sırları, dış HTTPS/TLS erişimi ve yeniden başlatma yönetimi gerekir. Uygulama testleri/build tekrar çalıştırılmadı; bu ek yalnızca dosya ve yapılandırma incelemesidir. Python 3.12 paket kurulumu ve gerçek host açılışı henüz doğrulanmadı.

## Resmî kaynaklar

- https://render.com/docs/blueprint-spec
- https://render.com/docs/python-version
- https://render.com/docs/free
- https://developers.cloudflare.com/workers/languages/python/stdlib/
- https://developers.cloudflare.com/workers/languages/python/packages/fastapi/
- https://upstash.com/pricing/redis
- https://upstash.com/docs/redis/overall/compatibility
