export const legalCompany = {
  brand: "PANTER Özel Güvenlik",
  legalName: "PANTER ÖZEL GÜVENLİK VE KORUMA HİZMETLERİ LİMİTED ŞİRKETİ",
  address:
    "Merkez Mahallesi, Bomonti Arkası Sokak, Nida Park Bomonti C Blok Sitesi, C Blok, No: 4G, Şişli / İstanbul.",
  kvkkApplicationContact: "[ŞİRKET ONAYI GEREKLİ: KVKK başvuru e-posta adresi ve başvuru usulü]",
  updatedAt: "11 Ekim 2026",
  draftNotice:
    "Şirket onayı bekleyen taslaktır. Yayına alınmadan önce işleme faaliyetleri, hukuki sebepler, saklama süreleri ve iletişim bilgileri şirket yetkilisi ve hukuk danışmanı tarafından doğrulanmalıdır.",
} as const;

export type LegalDocument = {
  slug: string;
  title: string;
  description: string;
  sections: Array<{
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
    table?: { headers: string[]; rows: string[][] };
  }>;
};

export const legalDocuments: LegalDocument[] = [
  {
    slug: "gizlilik-politikasi",
    title: "Gizlilik Politikası",
    description:
      "PANTER web sitesinde ziyaretçi, başvuru sahibi ve kurumsal kullanıcı bilgilerinin işlenmesine ilişkin taslak gizlilik açıklaması.",
    sections: [
      {
        heading: "Amaç ve kapsam",
        paragraphs: [
          "Bu politika, PANTER web sitesini ziyaret ederken, Panter'e Sor sohbetini kullanırken, teklif veya iş başvurusu talebi iletirken ya da yönetici/personel alanına erişirken işlenebilecek kişisel veriler hakkında genel bilgi verir. Metin, kod incelemesinde görülen işlevleri esas alan ve şirket onayı bekleyen bir taslaktır.",
          "Web sitesindeki çevrim içi risk ön değerlendirmesi yanıtları tarayıcı belleğinde işlenir; bu akış yanıtları uygulama sunucusuna veya veritabanına göndermez. Kullanıcı profesyonel destek için ayrıca iletişim kurarsa bu yeni iletişim, risk yanıtlarını otomatik olarak içermez.",
        ],
      },
      {
        heading: "Veri sorumlusu",
        paragraphs: [
          `${legalCompany.legalName}, ${legalCompany.address} adresinde veri sorumlusu olarak belirtilmiştir. Bu şirket kimliği ve adres doğrulanmıştır. MERSİS/vergi numarası ve KVKK başvurusu için özel iletişim bilgisi mevcut kodda doğrulanamadığından yayımlanmadan önce tamamlanmalıdır.`,
        ],
      },
      {
        heading: "İşlenebilecek veri kategorileri ve amaçlar",
        bullets: [
          "Teklif, inceleme ve iş başvurusu isteklerinde kullanıcı tarafından gönderilen ad-soyad, şirket, e-posta, telefon, şehir, talep konusu, mesaj ve isteğe bağlı ekler; talebi değerlendirmek, geri dönüş yapmak ve ilgili iş sürecini yürütmek amacıyla API üzerinden kaydedilebilir.",
          "Operasyon/etkinlik takvimi taleplerinde müşteri/şirket adı, proje, adres, tarih-saat, etkinlik türü, açıklama/notlar ve ekler `panter_operations_calendar` kaydına yazılabilir. İnceleme talebi ayrıca operasyon takvimi kaydı oluşturabilir; bu kayıtlar yetkili operasyon personelinin planlama ve koordinasyonu için kullanılır.",
          "İş başvurularında CV, mesleki yeterlilik, başvuru sahibinin verdiği iletişim bilgileri ve süreç durumu işlenebilir. Web sohbetindeki ekler başvuru isteğinin JSON içeriğinde iletilebilir; yönetici panelindeki ayrı CV kaydı ise dosya ve dosya meta verisini Supabase veritabanı ve yapılandırılmış dosya deposunda tutar.",
          "Panter'e Sor konuşmalarındaki kullanıcı ve asistan metinleri, rastgele oturum ve mesaj kimlikleriyle API'ye gönderilip `panter_chat_messages` tablosunda saklanır. Sohbet için harici bir üretken yapay zekâ API'sine gönderim kodda tespit edilmemiştir; yanıtlar istemci tarafında tanımlı kurallarla oluşturulur.",
          "Yönetici/personel hesabı kullanımında e-posta, parola doğrulama bilgisi, kullanıcı adı, rol, telefon gibi hesap alanları ve oturum için bearer token kullanılabilir. Token'ın tarayıcıda kalıcı depolandığı tespit edilmemiştir.",
          "API başarısız olduğunda teklif, iş başvurusu veya operasyon isteklerinin bazıları `panter-ai-requests` anahtarıyla tarayıcı `localStorage` alanına yedeklenebilir. Bu yedek kişisel veri içerebilir; tarayıcıda kalma süresi uygulama tarafından sınırlandırılmamıştır. Şirket bu davranışın amacı, erişim ve silme usulünü onaylamalıdır.",
          "İletişim bölümündeki klasik form arayüzü mevcut kodda veriyi gönderen bir submit işleyicisine bağlı değildir. Bu arayüz üzerinden form gönderimi gerçekleştiği iddia edilmemektedir. Telefon, e-posta ve harita bağlantıları kullanıcı seçerse ilgili sağlayıcıda açılır.",
        ],
      },
      {
        heading: "Hukuki sebepler ve toplama yöntemi",
        paragraphs: [
          "Veriler web arayüzüne kullanıcının yazdığı metinler ve eklediği dosyalarla, API istekleriyle, yönetici girişinde sunulan hesap bilgileriyle veya barındırma/uygulama altyapısının üretebileceği teknik kayıtlarla elde edilebilir. Teknik logların kapsamı ve saklama süresi yapılandırmadan ayrıca doğrulanmalıdır.",
          "Talep ve başvurular bakımından sözleşme öncesi işlemler, veri sorumlusunun hukuki yükümlülükleri, bir hakkın tesisi/kullanılması/korunması veya meşru menfaat gibi KVKK m.5'teki işleme şartları olay ve veri türü bazında şirketçe belirlenmelidir. Bu politika tek başına belirli bir hukuki sebebin bulunduğunu kanıtlamaz. Aydınlatma, açık rıza yerine geçmez; açık rıza yalnızca gerçekten gerekli faaliyetler için ayrıca değerlendirilir.",
        ],
      },
      {
        heading: "Alıcılar, hizmet sağlayıcıları ve yurt dışı",
        paragraphs: [
          "İstekler yapılandırılan FastAPI hizmetine ve Supabase altyapısına iletilebilir. Yetkili yönetici/personel, görev kapsamında başvuru ve taleplere erişebilir. Supabase projesinin veri merkezi bölgesi, alt işleyenleri, yedekleme konumu ve veri işleme sözleşmeleri yerel koddan kesin olarak doğrulanamamıştır. Supabase sağlayıcısı ve muhtemel yurt dışı aktarım, KVKK m.9 ve güncel aktarım rejimi yönünden şirket hukuk danışmanınca incelenmelidir.",
          "Google Maps ve Gmail bağlantıları yalnızca kullanıcı ilgili bağlantıya tıkladığında açılır. Next.js yazı tipleri build sırasında uygulamaya dahil edilir; uygulama kodunda analitik, reklam pikseli, video gömmesi veya üçüncü taraf izleme scripti tespit edilmemiştir. Bunların canlı dağıtımda değişmediği yayın öncesinde yeniden kontrol edilmelidir.",
        ],
      },
      {
        heading: "Saklama, silme ve güvenlik",
        paragraphs: [
          "Talep ve başvuru kayıtları için sonuçlanma tarihinden itibaren altı aylık azami saklama hedefi taslak olarak benimsenmiştir; hukuki yükümlülük, devam eden uyuşmazlık ve işleme amacı ayrıca değerlendirilmeden otomatik silme uygulanmaz. Yönetici kayıtları ve sistem logları için onaylanmış saklama süresi henüz doğrulanmamıştır.",
          "Şirketin fiili erişim kontrolü, yedekleme, log saklama, silme ve Supabase Storage ayarları ayrıca denetlenmelidir. Bu metin, kodda görülmeyen bir güvenlik tedbirinin mevcut olduğunu beyan etmez. İmha yükümlülüğü doğduğunda silme, yok etme veya anonimleştirme yöntemi veri türüne ve ortamına göre seçilmeli; işlem kayıtları mevzuatın öngördüğü süre boyunca tutulmalıdır.",
        ],
      },
      {
        heading: "KVKK kapsamındaki haklar ve başvuru",
        paragraphs: [
          "İlgili kişiler, KVKK m.11 kapsamındaki haklarını veri sorumlusuna iletebilir. Başvuru kanalı olarak henüz doğrulanmamış iletişim bilgisi: " +
            legalCompany.kvkkApplicationContact +
            ". Başvuru kimlik doğrulaması ve güvenli iletişim yöntemi şirket tarafından belirlenip yayından önce bu metne işlenmelidir. Talepler, mevzuattaki süre ve usullere göre cevaplanır.",
        ],
      },
      {
        heading: "Güncelleme ve taslak durumu",
        paragraphs: [
          `${legalCompany.updatedAt} tarihinde hazırlanmış bu metin nihai şirket politikası değildir. Sistem, tedarikçi, veri akışı veya mevzuat değiştiğinde gözden geçirilmeli; yayımlanmadan önce ${legalCompany.draftNotice}`,
        ],
      },
    ],
  },
  {
    slug: "kvkk-aydinlatma-metni",
    title: "KVKK Aydınlatma Metni",
    description:
      "Web sitesi ziyaretçi, iletişim, teklif ve sohbet işlemleri için 6698 sayılı Kanun kapsamında şirket onayı bekleyen aydınlatma taslağı.",
    sections: [
      {
        heading: "Veri sorumlusu ve irtibat",
        paragraphs: [
          `${legalCompany.legalName} (PANTER Özel Güvenlik), ${legalCompany.address} adresinde veri sorumlusu olarak belirtilmiştir. KVKK başvurusu için irtibat: ${legalCompany.kvkkApplicationContact}. Bu kanal tamamlanmadan metin nihai aydınlatma olarak kullanılmamalıdır.`,
        ],
      },
      {
        heading: "İşlenen veri kategorileri",
        bullets: [
          "Kimlik ve iletişim: ad-soyad, e-posta, telefon, şirket ve kullanıcı tarafından iletilen iletişim bilgileri.",
          "Talep/başvuru: hizmet konusu, şehir, mesaj, CV/ek dosyalar, mesleki deneyim ve başvuru sürecine ilişkin bilgiler.",
          "Operasyon planlama: müşteri/şirket adı, proje, adres, tarih-saat, etkinlik türü, açıklama/notlar ve ekler.",
          "Sohbet: kullanıcı tarafından girilen mesajlar, sohbet yanıtları, rastgele oturum ve mesaj kimlikleri.",
          "Hesap ve işlem: personel/yönetici kullanıcı e-postası, parola doğrulama verisi, rol, isteğin türü/durumu ve zaman damgaları.",
          "Teknik kayıtlar: yalnızca gerçekten oluştuğu ve kapsamı belirlendiği ölçüde web/API erişim kayıtları; canlı sistem log envanteri şirketçe doğrulanmalıdır.",
        ],
      },
      {
        heading: "İşleme amaçları",
        bullets: [
          "İletilen teklif ve hizmet taleplerini değerlendirmek, ilgili birime yönlendirmek ve geri dönüş sağlamak.",
          "İş başvurularını almak, adayın mesleki niteliklerini değerlendirmek ve işe alım adımlarını yürütmek.",
          "Operasyon ve etkinlik planlaması için müşteri, proje, konum, zaman ve ek bilgilerini kaydetmek ve koordine etmek.",
          "Panter'e Sor sohbetinde mesajı yanıtlamak ve konuşma metnini uygulama backend'inde saklamak.",
          "Yetkili personel/yönetici hesaplarının kimlik doğrulamasını ve rol bazlı erişimini yürütmek.",
          "Uygulanabilir hukuki yükümlülükleri yerine getirmek, bir hakkı kurmak/kullanmak/korumak ve bilgi güvenliği süreçlerini yürütmek.",
        ],
      },
      {
        heading: "Toplama yöntemi ve hukuki sebepler",
        paragraphs: [
          "Kişisel veriler; web arayüzündeki kullanıcı girdileri ve ekler, API istekleri, yönetici giriş ekranı ve varsa sunucu/altyapı kayıtları aracılığıyla elektronik ortamda toplanabilir. İletişim bölümündeki klasik form şu anda API'ye veri göndermediğinden bu kanal üzerinden veri toplandığı varsayılmamalıdır.",
          "KVKK m.5'teki sözleşmenin kurulması/ifasıyla doğrudan ilgili olma, hukuki yükümlülük, hakkın tesisi-kullanılması-korunması ve meşru menfaat işleme şartlarından hangisinin uygulanacağı, her amaç ve veri kategorisi için şirketçe teyit edilmelidir. Açık rıza gereken ayrı bir faaliyet varsa aydınlatmadan bağımsız ve özgür iradeyle alınmalıdır; bu taslak zorunlu açık rıza beyanı oluşturmaz.",
        ],
      },
      {
        heading: "Aktarım alıcı grupları ve amaçları",
        paragraphs: [
          "Veriler, talebin yönetimi ve uygulamanın işletilmesi amacıyla yetkili PANTER çalışanları/yöneticileri ile yapılandırılmış FastAPI ve Supabase altyapı hizmet sağlayıcılarına aktarılabilir. Aktarımın kapsamı, alt hizmet sağlayıcılar, yedekleme, erişim ve veri işleme sözleşmeleri yayın öncesinde tedarikçi kayıtlarıyla doğrulanmalıdır. Kanuni zorunluluk veya hakkın korunması halinde yetkili kamu kurumları/mahkemelerle sınırlı aktarım ayrıca gündeme gelebilir.",
        ],
      },
      {
        heading: "Yurt dışına aktarım",
        paragraphs: [
          "Supabase bağlantısı yapılandırılmıştır; ancak proje veri merkezi bölgesi, destek erişimleri, yedekleme bölgeleri ve alt işleyenlerin lokasyonu bu kod deposundan doğrulanamamıştır. Bu nedenle yurt dışına aktarımın olup olmadığı ve KVKK m.9 kapsamında hangi mekanizmanın gerektiği şirket tarafından sağlayıcı belgeleri ve gerçek proje ayarları üzerinden belirlenmelidir. Uygun hukuki mekanizma doğrulanmadan aktarım güvencesi bulunduğu söylenemez.",
        ],
      },
      {
        heading: "KVKK m.11 kapsamındaki haklar ve başvuru",
        paragraphs: [
          "İlgili kişiler; kişisel verilerinin işlenip işlenmediğini öğrenme, bilgi talep etme, amacını ve amaca uygun kullanımı öğrenme, aktarım yapılan üçüncü kişileri bilme, eksik/yanlış verilerin düzeltilmesini isteme, koşulları varsa silme/yok etme talep etme, yapılan işlemlerin aktarılan üçüncü kişilere bildirilmesini isteme, münhasıran otomatik analiz sonucu aleyhe bir sonuca itiraz etme ve kanuna aykırı işleme nedeniyle zararın giderilmesini talep etme haklarına sahiptir.",
          `Başvuru yöntemi ve güvenli irtibat adresi: ${legalCompany.kvkkApplicationContact}. Başvurular KVKK m.13 ve ilgili usul uyarınca yanıtlanır. Şirketin başvuru kanalı ve kimlik doğrulama süreci yayımdan önce tamamlanmalıdır.`,
        ],
      },
      {
        heading: "Aydınlatma ile açık rızanın ayrılığı",
        paragraphs: [
          "Bu metin kişisel verilerin işlenmesi hakkında bilgilendirme içindir; açık rıza beyanı veya hizmet sözleşmesi değildir. Aydınlatma, ilgili işlem açık rızaya dayansa da başka bir hukuki sebebe dayansa da yerine getirilmelidir.",
        ],
      },
    ],
  },
  {
    slug: "is-basvurusu-aydinlatma-metni",
    title: "İş Başvurusu Aydınlatma Metni",
    description:
      "PANTER iş başvurularında CV, iletişim ve mesleki bilgiler için ayrı aydınlatma taslağı.",
    sections: [
      {
        heading: "Veri sorumlusu ve başvurunun kapsamı",
        paragraphs: [
          `${legalCompany.legalName}, ${legalCompany.address} adresinde veri sorumlusudur. Başvuru iletişim kanalı: ${legalCompany.kvkkApplicationContact}. Mevcut aday akışı Panter'e Sor sohbetinde iş başvurusu/CV talebiyle başlar; kullanıcı mesajı, CV veya dosya, ad-soyad, telefon, e-posta, güvenlik kimlik kartı/lisansı ve deneyim bilgisi isteyebilir.`,
        ],
      },
      {
        heading: "İşlenen bilgiler ve amaç",
        bullets: [
          "Kimlik/iletişim bilgileri ve adayın gönderdiği CV/dosyalar: adayla iletişim kurmak, başvuruya uygunluğu değerlendirmek ve işe alım sürecini yürütmek.",
          "Mesleki nitelikler, deneyim, güvenlik lisansı/kimlik kartı bilgisi ve başvuru yazışmaları: pozisyonun objektif mesleki gerekliliklerini incelemek ve başvurunun durumunu yönetmek.",
          "Başvuru durumu, zaman damgası, dosya adı ve türü: yetkili işe alım personelinin süreç yönetimi ve kayıt tutması.",
        ],
      },
      {
        heading: "Toplama, aktarım ve erişim",
        paragraphs: [
          "Aday verileri, web sohbetine yazılan bilgiler ve eklenen dosyalarla toplanır. Tamamlanan başvuru talebi `/panter/requests` API'sine gönderilerek backend veritabanında kaydedilebilir; sohbet mesajları ayrı olarak mesaj metni ve oturum kimliğiyle saklanır. Kodda sohbet eki iletisi içerik metnine dönüştürülerek mesaj kayıt API'sine gönderilmez; ancak başvuru dosyası istek gövdesine eklenebilir.",
          "Yönetici panelindeki CV yönetim işlevi ayrıca CV metadata kaydını `panter_cvs` tablosuna ve dosyayı yapılandırılmış Supabase Storage bucket'ına yükleyebilir; indirme endpoint'i yetkili yönetici/personel girişi gerektirir. Bucket gizlilik ayarı, yetki politikaları, gerçek aday akışının hangi yöntemi kullandığı ve dosya imha adımları canlı ayarlardan doğrulanmalıdır. Erişim, görev gereği yetkilendirilmiş personelle sınırlı tutulmalıdır.",
        ],
      },
      {
        heading: "Hukuki sebep ve hassas veri uyarısı",
        paragraphs: [
          "İşe alım öncesi değerlendirmede uygulanacak hukuki sebep (ör. sözleşme öncesi işlemler, meşru menfaat veya ilgili hukuki yükümlülük) her veri unsuru için şirketçe belirlenmelidir. Sadece başvuru için gerekli bilgiler istenmeli ve işlenmelidir.",
          "Adaylardan sağlık verisi, adli sicil bilgisi veya diğer özel nitelikli kişisel verileri sohbet mesajına ya da CV'ye eklememeleri istenir. Bu verilerin hangi görev/kanun kapsamında ve hangi koşullarda gerekli olabileceği İK ve hukuk birimince ayrıca değerlendirilmeden toplanmamalıdır. Gereksiz özel nitelikli veri elde edilirse erişimi sınırlandırıp hukuka uygun silme değerlendirmesi yapılmalıdır.",
        ],
      },
      {
        heading: "Saklama ve imha",
        paragraphs: [
          "Sonuçlanan başvurular için süreç sonuç tarihinden itibaren altı aylık azami saklama hedefi taslaktır; başvuru geri çekme, uyuşmazlık, işe alım ve kanuni saklama gereklilikleri ayrıca incelenir. İşe alınan kişinin özlük kayıtları bu aday saklama hedefiyle otomatik silinmez; iş ilişkisi kayıtlarına özgü süreler uygulanır. JSON içindeki CV eki, `panter_cvs` ve Storage dosyasının tutarlı silinmesi gerekir.",
        ],
      },
      {
        heading: "Haklar ve başvuru",
        paragraphs: [
          `KVKK m.11 hakları için başvuru irtibatı: ${legalCompany.kvkkApplicationContact}. Başvuru kanalı ve doğrulama yöntemi onaylanmadan bu metin kesin aydınlatma olarak kullanılmamalıdır.`,
        ],
      },
    ],
  },
  {
    slug: "cerez-politikasi",
    title: "Çerez Politikası",
    description:
      "Web sitesi kodunda tespit edilen çerezler, yerel depolama ve üçüncü taraf teknolojilere ilişkin taslak envanter.",
    sections: [
      {
        heading: "İnceleme özeti",
        paragraphs: [
          "İncelenen Next.js uygulama kodunda `document.cookie`, `sessionStorage`, Google Analytics/gtag, reklam pikseli veya üçüncü taraf analiz scripti bulunmadı. Supabase istemcisi tarayıcıya eklenmemiştir; backend yapılandırmasında kullanılır. Uygulamadaki font dosyaları `next/font` ile derleme sırasında yerel çıktıya alınır. Google Maps ve Gmail bağlantıları kullanıcı tıklamasıyla dış siteyi açar.",
          "Bu envanter depo kodunun incelemesine dayanır; üretim CDN'i, ters proxy, güvenlik sağlayıcısı, sunucu logları ve sonradan eklenen scriptler hakkında tam ağ denetimi yapılmamıştır. Yayın öncesi tarayıcı geliştirici araçlarıyla canlı alan adı üzerinde yeniden denetim gerekir.",
        ],
      },
      {
        heading: "Tespit edilen tarayıcı depolaması",
        table: {
          headers: ["Ad / tür", "Sağlayıcı", "Amaç ve süre", "Sınıf / dayanak"],
          rows: [
            [
              "`panter-ai-requests` / localStorage",
              "PANTER web uygulaması",
              "Backend isteği başarısız olduğunda bazı teklif, iş başvurusu veya operasyon kayıtlarını tarayıcıda yedekleyebilir. Süre kodda belirlenmemiştir; kullanıcı tarayıcı verisini temizleyene kadar kalabilir.",
              "Çerez değildir; kalıcı yerel tarayıcı depolamasıdır. Zorunlu/tercihli sınıflandırması ve hukuki dayanağı şirket ve hukuk danışmanınca incelenmelidir.",
            ],
          ],
        },
      },
      {
        heading: "Çerez tercihleri ve kontrol",
        paragraphs: [
          "Mevcut kodda tercihli analitik/reklam çerezi bulunmadığından sahte kabul-ret paneli gösterilmez ve rıza tercihi kaydedilmez. Çerez Tercihlerim bağlantısı bu envanteri açıklar; kullanıcı tarayıcı ayarlarından yerel depolama verisini silebilir. `panter-ai-requests` kayıtlarının silinmesi, bekleyen talebin kaybolmasına yol açabileceğinden önce PANTER ile iletişime geçilmesi önerilir.",
          "Siteye ileride zorunlu olmayan çerez veya benzer izleme teknolojisi eklenirse; amaç, sağlayıcı, süre, taraf niteliği ve hukuki dayanak envantere eklenmeli, gerekli rıza etkinleştirme öncesinde alınmalı ve reddetme/geri çekme seçenekleri eşit erişilebilirlikte sunulmalıdır.",
        ],
      },
      {
        heading: "Yönetici oturumu ve güvenlik belirteci",
        paragraphs: [
          "Yönetici API'sinde bearer token kullanımı tespit edilmiştir; uygulama kodu bu token'ı çerez veya Web Storage'a yazmıyor. Sunucu tarafındaki altyapı oturum davranışı ve güvenlik logları ayrıca kontrol edilmelidir. Bu nedenle listede süreli bir yönetici çerezi tanımlanmamıştır.",
        ],
      },
      {
        heading: "Güncelleme ve onay",
        paragraphs: [
          `Bu liste ${legalCompany.updatedAt} tarihinde kod incelemesiyle hazırlanmıştır. Canlı ortam taraması, localStorage yedekleme davranışının amacı/süresi ve sağlayıcı konumları hakkında şirket onayı gereklidir. ${legalCompany.draftNotice}`,
        ],
      },
    ],
  },
  {
    slug: "veri-saklama-ve-imha-politikasi",
    title: "Kişisel Veri Saklama ve İmha Politikası",
    description:
      "Web sitesi kayıtları için altı aylık saklama hedefi, mevzuat istisnaları ve genel imha ilkelerini açıklayan taslak.",
    sections: [
      {
        heading: "Amaç, kapsam ve temel ilkeler",
        paragraphs: [
          "Bu taslak, PANTER web sitesiyle ilişkili kişisel veriler için amaçla sınırlı saklama, süre sonunda güvenli imha ve imha kayıtlarının korunması yaklaşımını tanımlar. Şirketin tüm iş süreçleri, işleme envanteri ve VERBİS yükümlülüğü ayrıca değerlendirilmeli; yayımdan önce şirket içi politika onaylanmalıdır.",
          "Altı ay, imha işleminin periyodu değil; tabloda belirtilen ve hukuken uygun veri grupları için hedeflenen azami saklama süresidir. Periyodik imha, imha yükümlülüğü doğmuş kayıtların tekrar eden gözden geçirme aralığıdır ve mevzuattaki azami süreyi aşamaz. Bu taslakta altı ayda bir kontrol öngörülür; daha erken imhaya engel yoktur.",
        ],
      },
      {
        heading: "Saklama ve imha tablosu",
        table: {
          headers: ["Veri grubu", "Başlangıç olayı", "Taslak saklama hedefi", "Önemli istisna"],
          rows: [
            [
              "CV ve sonuçlanmış iş başvurusu",
              "Başvuru sürecinin sonuçlandığı tarih",
              "Hukuken uygun olması koşuluyla en çok 6 ay",
              "İşe alınan personelin özlük kaydı değildir; hukuki uyuşmazlık veya somut yükümlülük varsa ayrı değerlendirilir.",
            ],
            [
              "Sonuçlanmış iletişim talebi",
              "Talebin kapatıldığı tarih",
              "Hukuken uygun olması koşuluyla en çok 6 ay",
              "Talep bir sözleşme/uyuşmazlık dosyasına dönüşürse ilgili kayıt ayrı süreye tabi olabilir.",
            ],
            [
              "Kapanmış operasyon/etkinlik kaydı",
              "Etkinlik veya operasyonun tamamlandığı tarih",
              "Hukuken uygun olması koşuluyla en çok 6 ay",
              "Açık operasyon, sözleşme, yasal yükümlülük veya uyuşmazlıkla ilişkili kayıtlar ayrı değerlendirilir.",
            ],
            [
              "Kapanmış teklif talebi",
              "Teklif sürecinin sonuçlandığı tarih",
              "Hukuken uygun olması koşuluyla en çok 6 ay",
              "Muhasebe, vergi veya sözleşme belgesi niteliğindeki kayıtlar bu hedefe göre otomatik silinmez.",
            ],
            [
              "Kaydedilen AI sohbet geçmişi",
              "Son mesaj veya konuşmanın tamamlandığı tarih",
              "Hukuken uygun olması koşuluyla en çok 6 ay",
              "Konuşma içindeki özel nitelikli/gereksiz veriler için daha kısa süre ve ayrı işlem gerekebilir.",
            ],
            [
              "Risk ön değerlendirme yanıtları",
              "Uygulamada sunucu kaydı yoktur; rapor sayfası kapanınca tarayıcı belleği temizlenir.",
              "Merkezi kayıt saklama süresi uygulanmaz.",
              "Kullanıcı sonucu kendi cihazında kaydederse kopyanın kontrolü kullanıcıdadır. Destek talebine otomatik eklenmez.",
            ],
            [
              "İmha işlem kayıtları",
              "İmha işleminin gerçekleştirildiği tarih",
              "En az 3 yıl",
              "Diğer hukuki saklama yükümlülükleri daha uzun süre öngörebilir.",
            ],
          ],
        },
      },
      {
        heading: "Altı aylık hedeften ayrı tutulacak kayıtlar",
        bullets: [
          "Personel özlük, SGK, bordro, muhasebe ve vergi kayıtları.",
          "Sözleşmeler ve sözleşmenin kurulması/ifası veya kanuni ispat için saklanması gereken belgeler.",
          "Devam eden ya da makul şekilde öngörülebilir uyuşmazlık, inceleme veya hukuki talebe konu kayıtlar.",
          "Kanunen veya yetkili makam kararıyla daha uzun saklanması gereken veriler.",
          "İmha işlem kayıtları; bunlar için mevzuatta öngörülen en az üç yıllık saklama gözetilir.",
        ],
      },
      {
        heading: "İmha yöntemleri ve uygulama",
        paragraphs: [
          "Silme, kayıtlı kullanıcı erişiminin kaldırılması ve verinin ilgili ortamdan erişilemez kılınmasıdır. Yok etme, verinin bulunduğu ortamın uygun teknik yöntemle erişilemez ve geri getirilemez hâle getirilmesidir. Anonimleştirme, başka verilerle eşleştirilse dahi kişinin belirlenemeyeceği hâle getirilmesidir; yalnızca kimlik alanını kaldırmak anonimleştirme sayılmaz.",
          "CV için veritabanındaki `panter_cvs` kaydı ile Supabase Storage dosyası tek bir kontrollü iş akışında birlikte ele alınmalıdır. İşlem hata verirse kısmi silme kaydı ve yeniden deneme kuyruğu gerekir. Başvuru JSON'u içine eklenen dosya kopyaları, sohbet metinleri, yedekler ve loglar ayrıca bulunup değerlendirilmelidir. Canlı veriye yönelik otomatik temizlik veya migration bu taslakla etkinleştirilmemiştir.",
        ],
      },
      {
        heading: "Hukuki saklama / imha durdurma kontrolü",
        paragraphs: [
          "İmha öncesinde veri sahibi/kayıt kimliği, sonuçlanma tarihi ve kaynak sistem doğrulanmalı; açık hukuki saklama yükümlülüğü, denetim, uyuşmazlık veya resmi koruma talebi kontrol edilmelidir. Geçerli saklama istisnası varsa yalnızca gerekli veriler sınırlandırılmış erişimle tutulur ve istisna bitiş tarihi kaydedilir. Süre dolduğunda imha yeniden değerlendirilir.",
        ],
      },
      {
        heading: "Yedekler, sorumluluk ve kayıt",
        paragraphs: [
          "Yedeklerin saklama süresi, sağlayıcı bölgesi ve yedekten silme/üzerine yazma döngüsü henüz doğrulanmamıştır; yedeklerde anında noktasal silme yapıldığı varsayılmamalıdır. Şirket içi prosedür, veri sorumlusu yetkilisi, sistem yöneticisi ve kayıt sahibi rollerini belirlemelidir. İmha tarihi, yöntem, kapsam, onay, hata ve yeniden deneme kayıtları kişisel veriyi gereksiz çoğaltmadan saklanmalı; en az üç yıllık süre onaylanmalıdır.",
        ],
      },
    ],
  },
  {
    slug: "kullanim-kosullari",
    title: "Kullanım Koşulları",
    description:
      "PANTER web sitesinin kullanımı, içerik hakları ve çevrim içi araçların sınırları için onay bekleyen kullanım koşulları taslağı.",
    sections: [
      {
        heading: "Amaç ve bilgi niteliği",
        paragraphs: [
          "Web sitesi PANTER Özel Güvenlik hizmetleri hakkında genel bilgi sunar ve kullanıcıların talep/iletişim kanallarını bulmasına yardımcı olur. Site metinleri, aksi ayrıca kararlaştırılmadıkça bağlayıcı fiyat teklifi, hizmet sözleşmesi veya belirli bir sonucu garanti eden taahhüt değildir.",
          "Hizmetin kapsamı, mevzuata uygunluk ve uygulanabilirlik yetkili görüşme ve ayrı sözleşmelerle belirlenir. Şirketin kabul etmediği ya da hukuken geçerliliği doğrulanmamış sorumluluk sınırlamaları bu taslağa kesin hüküm olarak eklenmemiştir.",
        ],
      },
      {
        heading: "Teklif ve iletişim talepleri",
        paragraphs: [
          "Panter'e Sor üzerinden iletilen teklif, inceleme veya başvuru bilgileri talebin değerlendirilmesi için işlenebilir. İletilen bilgi ve dosyaların doğru, gerekli ve kullanıcının paylaşmaya yetkili olduğu bilgiler olması beklenir. İletişim bölümünde gösterilen klasik form mevcut sürümde veri göndermez; işlerlik ve aydınlatma düzenlemesi yayın öncesi tamamlanmalıdır.",
        ],
      },
      {
        heading: "Sohbet asistanı ve risk ön değerlendirmesi",
        paragraphs: [
          "Panter'e Sor aracı istemci tarafında tanımlanmış yanıt mantığı ve mevcut backend kayıt akışıyla çalışır. Yanıtlar uzman görüşü, hukuki tavsiye veya acil müdahale hizmeti değildir; hassas kişisel veya güvenlik bilgileri paylaşılmamalıdır.",
          "Risk ön değerlendirmesi verilen cevaplara dayalı, bilgilendirme amaçlı bir araçtır. Kesin tehdit tespiti, saha denetimi, kapsamlı profesyonel risk analizi veya koruma garantisi sağlamaz; saha incelemesinin yerine geçmez. Yanıtlar rapor oluşturmak için tarayıcıda işlenir ve sunucuya gönderilmez.",
        ],
      },
      {
        heading: "Marka ve içerik hakları",
        paragraphs: [
          "PANTER adı, logosu, metinleri, tasarımları ve fotoğraflar ilgili hak sahiplerine aittir veya kullanım izni kapsamında yayımlanır. Önceden yazılı izin ve yürürlükteki mevzuatın izin verdiği istisnalar dışında kopyalama, ticari kullanım veya yeniden yayımlama yapılmamalıdır. Üçüncü taraf bağlantılarının içeriği ilgili sağlayıcının sorumluluğundadır.",
        ],
      },
      {
        heading: "Kullanıcının dikkat etmesi gerekenler",
        bullets: [
          "Alarm kodu, gerçek kamera konumu, devriye rotası, bina planı, erişim bilgisi ve benzeri hassas güvenlik ayrıntılarını sohbet veya web formlarında paylaşmayın.",
          "Özel nitelikli kişisel verileri ve başkalarına ait bilgileri hukuki dayanak ve yetki olmadan göndermeyin.",
          "Siteyi hukuka aykırı amaçla, hizmeti aksatacak veya başkalarının haklarını ihlal edecek biçimde kullanmayın.",
        ],
      },
      {
        heading: "Değişiklik ve şirket onayı",
        paragraphs: [
          `Bu kullanım koşulları taslaktır ve ${legalCompany.updatedAt} tarihinde hazırlanmıştır. Yürürlük tarihi, yetkili iletişim bilgileri, uygulanacak hukuk ve varsa kesin sözleşme hükümleri şirket yetkilisi ve hukuk danışmanı tarafından onaylanmalıdır.`,
        ],
      },
    ],
  },
];
