# Ücretsiz Altyapıdan Ücretli Ölçeğe Geçiş

Uygulama Supabase, Redis uyumlu limit servisi ve API URL'sini ortam
değişkenlerinden alır. Ücretli plana geçişte uygulama veri modelini değiştirmek
yerine hizmet endpoint'leri/limitleri güncellenmelidir. Gerçek ücretsiz
ticari backend hizmeti henüz doğrulanmadığından bu kılavuz sağlayıcıdan
bağımsız geçiş adımlarını tanımlar.

## Frontend

- Statik Next.js çıktısı bir Pages/CDN hostundan başka statik hosta taşınabilir.
- Next.js SSR gerekiyorsa `NEXT_OUTPUT_MODE` ayarını varsayılan standalone
  moda döndürün ve build/deploy platformunun Next.js 16 Node runtime
  desteğini doğrulayın.
- Yeni hostta `NEXT_PUBLIC_PANTER_API_URL` değerini gerçek, HTTPS API adresine
  build-time environment variable olarak ayarlayıp yeniden derleyin.
- Bu değişken herkese açık API adresidir, **secret değildir**. Supabase secret,
  DB URI, JWT secret veya Redis URL'sini `NEXT_PUBLIC_*` olarak vermeyin.

## Backend ve Redis

- Backend için `backend/Dockerfile` kullanılabilir. Container stateless ve
  non-root çalışır; yüklenen CV'ler Supabase Storage'da kalır, yerel disk
  kalıcı kabul edilmez.
- Ücretli container planına geçerken imajı aynı tutup `PORT` ve backend
  secret'larını sağlayıcının secret manager'ına aktarın. En az iki instance'a
  geçmeden önce TLS Redis endpoint'inin ortak rate-limit counter'ları
  kullandığını doğrulayın.
- `RATE_LIMIT_REDIS_URL` tek değişkenle Redis-uyumlu TLS servisine geçirilebilir.
  Upstash Free'den ücretli plana geçiş için sağlayıcının güncel kontrol
  paneli/plan şartlarına göre yeni URL'yi secret store'a yazıp deploy edin;
  ücretli modele/kredi kartına geçiş açık maliyet onayı gerektirir.
- Farklı host arkasında `TRUSTED_PROXY_IPS` değerine yalnızca API'ye doğrudan
  bağlanan proxy CIDR'larını ekleyin. Proxy header'ını herkese güvenilir
  saymayın. CORS'a yalnızca kullanılan gerçek HTTPS web origin'lerini ekleyin.
- Eski ve yeni backend aynı anda çalışacağı geçişte ikisi de aynı Supabase ve
  Redis endpoint'ini kullansın. Health, login/role kontrolleri, CV transferi,
  limitler ve operasyon API'leri doğrulanmadan eskiyi kapatmayın.

## Supabase Free → ücretli plan

Supabase'in güncel fiyat sayfasında Pro başlangıcı **25 USD/ay** olarak listeli;
ücretli kullanım, compute/ek kota ve vergiler toplamı değiştirebilir. Sayfada
8 GB database, 100 GB file storage, 250 GB egress ve 7 günlük günlük yedekler
listeleniyor. Satın almadan önce güncel fiyat ve proje bazlı compute ücretini
doğrulayın.

Güvenli geçiş:

1. Yedek kapsamını belirleyin: PostgreSQL + Storage obje dosyaları + bucket
   metadata/policies. Yalnızca SQL yedeği CV dosyalarını kapsamaz.
2. Çıkış/geri yükleme testini güvenli, ayrı bir hedefte yapın; gerçek admin
   kullanıcı kaydını değiştirmeyin.
3. Supabase Dashboard'da plan yükseltmesini şirketin maliyet onayıyla yapın.
4. `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_DB_URL` aynı projeyi
   göstermeye devam etmeli; yeni DB pooler/direct URI gerekiyorsa yalnızca
   backend secret store'da değiştirin.
5. Storage `pantercv` private kalmalı; bucket public yapılmamalı.
6. Uygulama migration'larını gözden geçirip açık onay olmadan canlıya
   uygulamayın. 002 izin migration'ını yükseltme işlemiyle karıştırmayın.
7. Doğrudan DB yedeği Windows'ta `pg_dump` ile (secret'i komut metnine
   yazdırmadan) alınabilir:

   ```powershell
   $env:PGPASSWORD = "<securely supplied password>"
   pg_dump --format=custom --no-owner --no-acl --dbname="$env:SUPABASE_DB_URL" --file="panter-before-upgrade.dump"
   Remove-Item Env:PGPASSWORD
   ```

   Password'ü shell history, terminal çıktısı veya repository'ye yazmayın.
   Connection URI bir secret store'dan alınmalı. Dosyayı şifreli, erişimi
   kısıtlı bir yerde saklayın. Geri yükleme komutu hedef DB'ye yazar; önce hedefi
   doğrulayın ve onay alın:

   ```powershell
   pg_restore --no-owner --no-acl --dbname="$env:RESTORE_TARGET_DB_URL" "panter-before-upgrade.dump"
   ```

   `pantercv` nesneleri ayrıca Supabase Storage API'siyle yedeklenmelidir; bu
   doküman veya SQL dump Storage yedeği almaz.

## Retention, KVKK ve kişisel veri

- `backend/migrations/003_panter_chat_retention.sql` yalnızca
  `prune_panter_chat_messages_before(cutoff)` isimli manuel yardımcı fonksiyonu
  oluşturur. Migration'ı uygulamak veya fonksiyonu çağırmak veri değiştirir;
  her biri için onay ve önceden doğrulanmış yedek gerekir. Otomatik cron yoktur.
- Kesin saklama süresi hukuk/iş süreçleri tarafından belirlenmeli; herhangi
  bir varsayılan süre seçilmemiştir. Saklama süresi, yasal zorunluluklar,
  uyuşmazlık hold'ları, başvuru süreci ve veri sahibi talepleriyle uyumlu olmalı.
- CV silme iş akışı tasarımı: yetkili kullanıcı ve sebep doğrula; retention/
  legal-hold kontrolü; storage obje silinmesini ve DB kaydını bir audit kaydıyla
  tutarlı hale getir; hata halinde tamamlanmamış silmeyi görünür kıl ve yeniden
  denemeyi kontrollü yap. Storage dosyasıyla birlikte kopyalar, yedek
  saklama/expiry ve loglar da değerlendirilmelidir. Şu anda bu doküman yeni bir
  CV silme endpoint'i veya otomatik silme işi eklemez.
- KVKK rol dağılımı, işleme amacı/hukuki sebep, aydınlatma metni, başvuru
  süreci, veri minimizasyonu, silme/anonimleştirme, veri işleyen sözleşmeleri,
  yurt dışına aktarım, saklama ve ihlal bildirim süreçleri için şirketin
  sorumluları ve uzman hukuk danışmanı karar vermelidir. Bu belge hukuki görüş
  değildir.
