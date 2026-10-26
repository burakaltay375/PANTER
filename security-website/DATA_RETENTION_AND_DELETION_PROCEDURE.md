# Kişisel Veri Saklama ve İmha — İç Uygulama Prosedürü Taslağı

**Durum:** Operasyonel taslak; veri sorumlusu yetkilisi, sistem sahibi ve hukuk danışmanı onayı bekleniyor.  
**Önemli:** Bu prosedür hiçbir canlı veriyi silmez, mevcut retention migration'ını uygulamaz ve otomatik iş/zamanlayıcı oluşturmaz.

## 1. Amaç ve roller

Bu prosedür, amaç sona erdiğinde veya saklama süresi dolduğunda PANTER web uygulaması kişisel verilerinin güvenli ve tutarlı biçimde silinmesi, yok edilmesi ya da anonimleştirilmesi için önerilen asgari iş akışıdır.

- **Veri sorumlusu yetkilisi:** Süreleri ve hukuki saklama istisnalarını onaylar; imha raporunu onaylar.
- **Sistem yöneticisi:** Yetkili sistemlerde silme işlemini uygular; hata/yeniden denemeyi kaydeder.
- **Süreç sahibi (İK / teklif / operasyon):** Kayıt sonucunu ve iş amacının bitişini doğrular.
- **Hukuk danışmanı:** Uyuşmazlık, inceleme, kanuni saklama ve aktarım istisnalarını değerlendirir.

Bu roller gerçek kişilerle atanmalı, vekalet ve görev ayrılığı belirlenmelidir.

## 2. Süre kuralı

1. Saklama süresi her veri amacı için ayrı belirlenir. Altı ay, tüm şirket kayıtları için genel süre değildir.
2. Web teklif, iletişim ve sonuçlanmış aday başvurularında altı ay, ilgili sürecin sonuçlanma tarihinden itibaren **şirket/hukuk onayıyla kullanılabilecek azami hedef** olarak önerilir.
3. Bu altı aylık süre, imha kontrol periyodu değildir. Taslakta imha takvimi en geç altı ayda bir işletilir; daha erken imha yapılabilir ve mevzuatın gerektirdiği aralık aşılmaz.
4. İşe alınan adayın özlük dosyası, bordro/SGK, muhasebe/vergi belgeleri, sözleşmeler, uyuşmazlık dosyaları ve yasal saklama yükümlülüğü olan kayıtlar ilgili mevzuat/sözleşme bazında ayrı takvime tabidir.
5. İmha işlem kayıtları, geçerli düzenlemeye göre en az üç yıl tutulur. Daha uzun saklama yükümlülüğü varsa uzun olan süre uygulanır.
6. Supabase/API logları, yedekler ve localStorage yedekleri için süreler henüz teyit edilmemiştir. Bunlara yeni süre varsayılmadan önce sağlayıcı ve sistem ayarları envantere alınır.

## 3. Periyodik gözden geçirme

Yetkili süreç sahibi, yılda en az iki kez ve ayrıca başvuru/talep kapatıldığında veri envanterini gözden geçirir. Her kayıt grubu için kaynak sistem, kayıt tarihi, süreç durumu, imha hedefi ve hukuki saklama istisnası belirlenir. İmha zamanı gelmiş kayıtlar aday listesine alınır; otomatik ve toplu silme öncesi sorumlu onayı alınır.

## 4. İmha öncesi kontrol

Her kayıt grubu için:

1. İlgili kişi/kayıt referansını ve kaynak sistemleri doğrulayın.
2. Başvuru/talebin tamamlanma tarihini ve yürürlükteki saklama çizelgesini doğrulayın.
3. Yasal yükümlülük, devam eden/öngörülen uyuşmazlık, resmi talep, denetim veya sözleşmesel saklama gereğini kontrol edin.
4. Geçerli istisna varsa etkilenen kayıtları ayırın, amacı/sahibi/bitiş tarihini kaydedin, erişimi sınırlandırın ve geri kalan uygun veriyi imha edin.
5. Kontrolü ve onayı, mümkün olduğunca veri içeriğini kopyalamayan bir işlem kaydıyla belgelendirin.

## 5. Sistem başına kapsam

| Sistem/kayıt | İmha kapsamı | Uygulama notu |
|---|---|---|
| `panter_admin_requests` | İstek alanları, durum/meta verisi ve JSON içindeki ekler | İstek içeriğinde CV/base64 kopyası olabilir. Yalnızca tablo satırını silmek diğer kopyaları temizlemeyebilir. |
| `panter_operations_calendar` | Operasyon/etkinlik başlığı, müşteri, proje, adres, zaman, notlar ve ekler | İnceleme talebi aynı kişisel verilerin ayrı operasyon kaydını oluşturabilir. Takvim ve ekler birlikte ele alınmalıdır. |
| `panter_chat_messages` | Sohbet metinleri, oturum/mesaj ilişkili kişisel içerik | Aynı başvuru içeriğinin sohbet içinde ayrıca yer alıp almadığını kontrol edin. |
| `panter_cvs` | CV metadata satırı ve ilişkili Storage nesnesi | DB satırı ile dosya silme birlikte koordine edilmeli; kısmi hata görünür olmalı ve kontrollü tekrar denenmelidir. |
| API/hosting/log | İlgili erişim/işlem kayıtları | Log formatı, erişimi, lokasyonu ve saklama süresi henüz doğrulanmamıştır. Sağlayıcıyla log/backup silme sınırları netleştirilmeli. |
| Supabase yedekleri | Süresi dolmuş kayıtların yedek döngüsünden çıkması | Yedeklerde anlık noktasal silme varmış gibi davranmayın. Sağlayıcı saklama/restore kurallarını belgeleyin. |
| Tarayıcı `localStorage` | `panter-ai-requests` başlıklı başarısız API yedekleri | Uygulama tarafından şu an yaş sınırı belirlenmiyor. Güvenli teslim, yeniden deneme ve kullanıcıya temizleme yönlendirmesi tasarlanmadan bu grupta tam imha güvencesi vermeyin. |
| Risk değerlendirme | Risk yanıtları | Kodda merkezi sunucu kaydı yok; geçici React state'i sayfa/oturum sona erince kaybolur. Kullanıcının yazdırdığı/indirdiği rapor PANTER sisteminde değildir. |

## 6. Yöntem seçimi

- **Silme:** Canlı sistemde kullanıcının kayda erişimini kaldırın ve ortamın desteklediği şekilde kaydı silin. Silme/soft-delete davranışını ve yedek kapsamını doğrulayın.
- **Yok etme:** Fiziksel/lojik ortamda geri getirilemeyecek biçimde yok etme gerekiyorsa, sağlayıcının doğrulanmış yöntemiyle uygulayın.
- **Anonimleştirme:** Kimlik ve yeniden ilişkilendirme imkanı bulunan alanları, makul ek verilerle dahi kişinin belirlenmesini engelleyecek şekilde dönüştürün; sadece doğrudan tanımlayıcıyı çıkarmayı anonimleştirme saymayın.

Yöntem mevzuat, ortam ve kaydın niteliğine göre seçilir. Bu belge bir teknik silme betiği veya çalışan scheduler değildir.

## 7. İşlem kanıtı ve hata yönetimi

Her imha işlem kaydı şu asgari bilgileri içermelidir:

- işlem kimliği ve onay tarihi;
- sorumlu ve uygulayan rol;
- veri grubu/kaynak sistem ve kapsanan kayıt referansı (gereksiz kişisel içerik olmadan);
- silme/yok etme/anonimleştirme yöntemi;
- başarı, kısmi başarı, hata nedeni ve yeniden deneme tarihi;
- hukuki saklama istisnası varsa dayanak kategorisi, onaylayan ve gözden geçirme tarihi.

İmha kayıtlarını en az üç yıl saklama gereğini hukuk danışmanı ile teyit edin. Kısmi hata durumunda başarı sonucu verilmez; ilgili kayıt erişimi kısıtlanır, olay sahibine bildirilir ve yeniden deneme/eskalasyon belgelenir.

## 8. Kod/altyapı değişikliği ön şartları

Otomatik imha uygulamadan önce kayıtların farklı kopyaları, saklama başlangıç olayları, hukuki istisna işaretleri, yetki sınırları, Storage hataları, loglar ve yedekler için tasarım/test yapılmalıdır. Gerekirse migration ve scheduler ayrı değişiklik olarak hazırlanıp şirket onayına sunulmalıdır. Mevcut `003_panter_chat_retention.sql` taslağı bu çalışma sırasında uygulanmamıştır.
