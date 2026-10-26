# PANTER yasal metinler — yayına alma kontrol listesi

**Durum:** İnceleme taslağı; şirket yetkilisi ve hukuk danışmanı onayı yok.  
**Hazırlık tarihi:** 11 Ekim 2026  
**Kapsam:** Web uygulamasında görülen istemci ve FastAPI akışları. Bu belge hukuki görüş değildir.

## Yayın öncesi zorunlu şirket doğrulamaları

- [ ] Veri sorumlusu ticaret unvanı ve Bomonti/Şişli adresini güncel ticaret sicili kayıtlarıyla teyit edin.
- [ ] MERSİS ve vergi numarasını doğrulayın. Kamuya açık yasal metinlerde gösterilip gösterilmeyeceğine karar verin.
- [ ] KVKK m.13 başvurularını kabul edecek adres/e-posta, güvenli başvuru kanalı ve kimlik doğrulama usulünü belirleyin. Web sitesinde doğrulanmamış bir adresi yayımlamayın.
- [ ] Teklif, iş başvurusu, sohbet, yönetici hesabı, log ve CV verileri için işleme amacı, KVKK m.5/6 hukuki sebebi ve veri kategorisi bazında saklama sürelerini şirket kayıtlarıyla eşleştirin.
- [ ] Supabase proje bölgesini, yedek bölgelerini, alt işleyenleri, destek erişimlerini, DPA/veri işleme şartlarını ve fiili veri akışını panel/tedarikçi belgelerinden doğrulayın. Gerekiyorsa KVKK m.9'a uygun aktarım mekanizmasını hukuk danışmanıyla belirleyin. Bu kod incelemesi veri bölgesini veya geçerli aktarım mekanizmasını doğrulayamadı.
- [ ] API barındırma, reverse proxy/CDN, e-posta ve yedekleme sağlayıcılarının lokasyonunu, veri işleyen rollerini ve sözleşmelerini envantere ekleyin.
- [ ] `panter-ai-requests` localStorage yedeğinin hangi isteklere uygulandığını, veriyi kimin okuyabildiğini, nasıl güvenle teslim edildiğini, silme süresini ve hata/tekrar deneme davranışını belirleyin. Süre şu an kodda tanımlı değildir; bu risk giderilmeden bu yedekleme için kesin bir saklama süresi beyan etmeyin.
- [ ] Backend yanıtı başarısızken kullanıcıya localStorage yedeğinin durumu açıklanıyor mu ve tekrar gönderimde mükerrer kayıt oluşuyor mu? Üretimde gerçek ortamla test edin.
- [ ] CV JSON ekleri, `panter_cvs` veritabanı satırı, Storage nesnesi, chat mesajı ve yedeklerin silme/retention sürecini tek uçtan uca akış olarak test edin.
- [ ] CV bucket erişimini private bucket ayarı, service-role kullanım sınırı, yetki/RLS politikaları ve imzalı/korumalı indirme ile doğrulayın. Kodda yönetici indirme endpoint'i yetki kontrolü yapsa da canlı bucket ayarı ayrıca teyit edilmelidir.
- [ ] Başvuru verileri için özel nitelikli veriler toplanmamasını, adaylara görünür uyarı verilmesini ve yanlışlıkla alınan verilerin kısıtlı erişimle ele alınmasını teyit edin.
- [ ] Kamuya açık iletişim formunun şu an gönderim yapmadığını doğrulayın. Form çalıştırılacaksa önce gerçek backend bağlantısı, doğrulama, hata mesajı ve veri toplama noktasındaki aydınlatma bağlantısını tamamlayın; bu taslak formun çalıştığını iddia etmez.
- [ ] Canlı sitede cookie/localStorage/storage API'lerini, network isteklerini, CDN/reverse proxy kayıtlarını ve üçüncü taraf scriptlerini tarayın. Kod incelemesinde `document.cookie`, `sessionStorage`, analytics/ad pixels bulunmadı; bu, üretim tarayıcı davranışının kanıtı değildir.
- [ ] `Çerez Tercihlerim` hedefinin envanter bölümüne gittiğini test edin. Tercihli teknoloji eklenirse çalışır rıza paneli, eşit erişimli reddetme ve geri çekme işlevi geliştirin; görünüşte var olan ama işlevsiz bir panel sunmayın.
- [ ] Silme/anonimleştirme işlemlerini kayıt, dosya deposu, mesajlar, cache ve yedekler için yetkili test verisiyle prova edin.
- [ ] Personel, SGK/bordro, muhasebe/vergi, sözleşme, uyuşmazlık ve imha kayıtlarını web başvurularına verilen altı aylık hedeften ayrı sınıflandırın. İmha işlem kayıtları için en az üç yıllık saklama yükümlülüğünü doğrulayın.
- [ ] Periyodik imha periyodunu saklama süresinden ayrı belirleyin. Mevcut taslak altı ayda bir kontrol öngörür; otomatik silme/zamanlayıcı kurmaz.
- [ ] Yasal sayfalardaki taslak uyarısını, tarihleri, şirket bağlantılarını ve doğrudan URL'leri yayın öncesi onaylayın; onay sonrası taslak uyarısını kaldırma/değiştirme kararı verin.

## Kod incelemesinde doğrulananlar

- Teklif/iş başvurusu/inceleme istekleri `/api/panter/requests` üzerinden backend'e gönderilebilir ve Supabase `panter_admin_requests` tablosuna kaydedilebilir. İnceleme ve operasyon talepleri `panter_operations_calendar` kaydı da oluşturabilir.
- Operasyon/etkinlik talepleri `/api/panter/operation-events` üzerinden müşteri, proje, adres, zaman, not ve ek bilgileriyle `panter_operations_calendar` tablosuna kaydedilebilir.
- Sohbet mesajları `/api/panter/chat/messages` üzerinden `panter_chat_messages` tablosuna kaydedilebilir. Sohbet yanıt metni istemci tarafı kurallarıyla oluşturuluyor; harici üretken AI API çağrısı tespit edilmedi.
- CV yönetici işlevi `panter_cvs` tablosu ve yapılandırılan Supabase Storage bucket'ını kullanır. API seviyesinde yönetici yetkilendirmesi vardır; gerçek bucket erişim ayarı ayrıca doğrulanmalıdır.
- Risk ön değerlendirme cevapları istemci React state'inde kalır; backend'e gönderilmez.
- API hatası halinde bazı istekler `panter-ai-requests` adlı localStorage kaydına düşebilir; görünür/yapılandırılmış bir süre sınırı saptanmadı.
- Mevcut klasik iletişim formu gönderim handler'ına bağlı değildir.
- Admin bearer token kodda cookie/localStorage'a kalıcı yazılmıyor olarak incelenmiştir.
- `backend/migrations/003_panter_chat_retention.sql` mevcut, ancak bu inceleme sırasında migration uygulanmadı ve otomatik görev/scheduler etkinleştirilmedi.

## Dağıtım sınırı

Bu teslimat yasal metinleri ve bağlantıları ekler; canlı veriyi değiştirmez, migration çalıştırmaz, otomatik silme etkinleştirmez, Supabase ayarlarını değiştirmez ve yeni bir veri toplama servisi eklemez.
