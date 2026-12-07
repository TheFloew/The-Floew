# Flöw tarayıcı depolama ve çerez teknik envanteri
**İnceleme:** 7 Aralık 2026 · **Referans:** `js/app.js`, `js/saved-stories.js`, `js/baitbuster-ui.js`, `index.html` · **Durum:** Hukuk bürosu değerlendirmesine açık teknik çalışma

> **Bu belge Çerez Politikası değildir, onu değiştirmez ve yeni bir hukuki metin önermez.** 16 Ağustos 2026 tarihli hukuk bürosu metni **aynen korunur**. Bu envanter, mevcut uygulamanın teknik sınıflandırmasını ve büroya sorulacak soruları kaydeder.

## Sınıflandırma anahtarı
- **G1 — Kullanıcının açıkça talep ettiği işlev:** Kullanıcı bizzat tercih/işlev seçmiş ve bu tercihin uygulanması için yerel kayıt makul biçimde gerekli. “Kesinlikle gerekli” istisnası **otomatik değil**; kapsamı ve saklama süresi hukuk bürosunca değerlendirilmeli.
- **G2 — Hizmetin teknik işleyişi veya güvenlik:** İşlev için gereklilik, veri kapsamı ve süresi ayrıca gerekçelendirilmeli. Sadece performans artışı kesinlikle gerekli sayılmaz.
- **İ — İsteğe bağlı analitik / reklam:** Uygun açık rıza olmadan başlatılmamalı. Analitik ve reklam ayrı yönetilmeli.
- **D — Değerlendirme gerekli:** Kullanıcı isteğinden bağımsız otomatik yerleştirilen kayıt; amaç veya zorunluluk için daha fazla inceleme gerekiyor.

**Saklama süresi notu:** `localStorage` anahtarlarında kendiliğinden sona erme mekanizması yoktur; “süresiz” yazılan yerler bir yasal saklama kararı değil, kodun mevcut teknik davranışıdır. Veri içeriğinin geçerlilik süresi ile anahtarın cihazdan silinme süresi farklı olabilir. `sessionStorage` ilgili sekme oturumu bitene kadar tutulur.

## A. Kullanıcının açık seçimine bağlı kayıtlar

| Anahtar | Teknoloji / sağlayıcı | Amaç | İlk değerlendirme | Kodda saklama |
|---|---|---|---|---|
| `thefloew.preferences.v5` | localStorage / Flöw | Seçili haber kaynakları ve kategoriler, geçiş yönü, video seçenekleri | G1 | Süresiz / tarayıcı verileri silinene dek |
| `thefloew.foreignSources.v1` | localStorage / Flöw | Yabancı kaynak seçimleri | G1 | Süresiz |
| `thefloew.showSeconds.v1` | localStorage / Flöw | Kullanıcının belirlediği haber gösterim süresi | G1 | Süresiz |
| `thefloew.timeRange.v1` | localStorage / Flöw | Seçilen haber zaman aralığı | G1 | Süresiz |
| `thefloew.feedOrder.v1` | localStorage / Flöw | Algoritmik/kronolojik akış tercihi | G1 | Süresiz |
| `thefloew.keywordRules.v2` | localStorage / Flöw | Göster, gizle, uyar kelime kuralları | G1 | Süresiz |
| `thefloew.keywordFilter.v1` | localStorage / Flöw | Önceki anahtar kelime filtre yapılandırması | G1; eski sürüm rolü kontrol edilmeli | Süresiz |
| `thefloew.keywordWatch.v1` | localStorage / Flöw | Önceki kelime takip alanı | G1; eski sürüm rolü kontrol edilmeli | Süresiz |
| `thefloew.weather.v1` | localStorage / Flöw | Seçilen hava durumu şehri/görünümü | G1 | Süresiz |
| `thefloew.customRss.v1` | localStorage / Flöw | Kullanıcının eklediği özel RSS adresleri | G1 | Süresiz |
| `thefloew.nearDuplicateDedup.v1` | localStorage / Flöw | Benzer haberleri azaltma seçeneği | G1, kullanıcı tercihi; otomatik deduplikasyon ayrıca incelenmeli | Süresiz |
| `thefloew.videoAudioDefault.v1` | localStorage / Flöw | Video sesi varsayılanı | G1 | Süresiz |
| `thefloew.fxRatesVisible.v1` | localStorage / Flöw | Döviz bandı görünürlüğü | G1 | Süresiz |
| `thefloew.stockTickerVisible.v1` | localStorage / Flöw | Borsa bandı görünürlüğü | G1 | Süresiz |
| `thefloew.stockTickerScale.v1` | localStorage / Flöw | Borsa bandı ölçeği | G1 | Süresiz |
| `thefloew.newsContentScale.v1` | localStorage / Flöw | Haber metni/görsel ölçek tercihi | G1 | Süresiz |
| `thefloew.infoBlockScale.v1` | localStorage / Flöw | Bilgi alanı ölçek tercihi | G1 | Süresiz |
| `floew.savedStories.v1` | localStorage / Flöw | Kullanıcının kaydettiği haberler | G1; veri içeriklerinin hassasiyetine dikkat | Süresiz |
| `thefloew.baitbusterEnabled.v1` | localStorage / Flöw | BaitBuster açık/kapalı tercihi | G1 | Süresiz |

**Not:** G1 sınıfı tek başına “bütün ziyaretçilerde otomatik çalıştırılabilir” anlamına gelmez. Kullanıcının doğrudan seçmediği varsayılan ayarlar için depolama ihtiyacı ayrıca test edilmelidir. Özel RSS URL'leri cihazda kayıtlı olsa da ilgili hizmete istek gönderildiğinde sunucu/üçüncü taraf işlemeleri ayrıca incelenmelidir.

## B. İşlev/performans nedeniyle otomatik kullanılan kayıtlar

| Anahtar | Teknoloji / sağlayıcı | Amaç | İlk değerlendirme | Kodda saklama / geçerlilik |
|---|---|---|---|---|
| `thefloew.recentSeen.v1` | localStorage / Flöw | Daha önce görülen haberlerin akışta tekrarlanmasını azaltmak | **D**: otomatik haber okuma geçmişi; ayrı analiz şart | Haber işaretleri 6 saat; anahtarın fiziksel silinmesi ayrı |
| `thefloew.newsBatchCache.v1.*` | localStorage / Flöw | Haber akışının ilk yüklenmesi ve ağ hatalarında önbellek | **G2/D**: gerçekten gerekli teknik önbellekleme sınırları | Normal 20 dk, eski kopya en çok 24 saat; fiziksel silme ihtiyaç halinde |
| `thefloew.marketDataCache.v1` | localStorage / Flöw | Döviz/piyasa verilerinin önbelleği | **G2/D**: hizmet performansı; tercihten bağımsız yazma davranışı incelenmeli | Veri 6 saat geçerli; anahtar otomatik her zaman silinmiyor |
| `thefloew.floraVocabulary.v1` | localStorage / Flöw | Flöra sözcük/model yedeği; skorun hızlı kullanılabilmesi | **G2/D**: önbellek, kullanıcı kimliği olmadan ölçümlenebilir | Yedek 7 gün geçerli; anahtarın otomatik silinmesi ayrı |
| `thefloew.adsCatalog.v7.hor` ve `thefloew.adsCatalog.v7.ver` | localStorage / Flöw | Yatay/dikey reklam kataloğu ve kreatif meta verisi önbelleği | **D**: reklam sunumu için teknik gereklilik, içerik ve süre incelenmeli; davranışsal izleme olarak varsayılmamalı | `savedAt` var; saklama üst sınırı kodda ayrıca doğrulanmalı |

**Kritik ayrım:** Bu kayıtların localStorage içinde olması tek başına kullanıcı takibi anlamına gelmez. Buna karşılık “önbellek” adı verilmesi de otomatik olarak zorunlu kategoriye sokmaz. Özellikle `recentSeen` haber okuma davranışına ilişkin veri içerir; kullanıcı kimliği ile bağlanmaması ve yalnızca cihazda tutulması olumlu, fakat gereklilik ve süre tartışması sürer.

## C. İzin yönetimi ve izne tabi kimlikler

| Anahtar | Teknoloji / sağlayıcı | Amaç | İlk değerlendirme | Kodda saklama |
|---|---|---|---|---|
| `thefloew.cookieNotice.v1` | localStorage / Flöw | Çerez tercihi yapıldı mı, ne seçildi? | G2, rızanın uygulanması için gerekli | Yeni karar verilene/tarayıcı verisi silinene kadar |
| `thefloew.cookieConsentAudit.v1` | localStorage / Flöw | Tarihli izin karar geçmişi, son 20 kayıt | G2, rıza yönetiminin kayıt unsuru; ispat yeterliliği **onay bekliyor** | Son 20 karar; kendiliğinden zamana bağlı silme yok |
| `thefloew.ga4Consent.v1` | localStorage / Flöw | Analitik izni | G2, izin uygulanması | Tercih değiştirilene/tarayıcı verisi silinene kadar |
| `thefloew.adsConsent.v1` | localStorage / Flöw | Reklam/pazarlama izni | G2, izin uygulanması | Tercih değiştirilene/tarayıcı verisi silinene kadar |
| `thefloew.analyticsVisitor.v1` | localStorage / Flöw | Kalıcı ziyaretçi kimliği, Flüsh kullanım analitiği | **İ: analitik** | Kullanıcı analitik iznini geri alınca silinir; aksi halde süre sınırı yok |
| `thefloew.analyticsSession.v1` | sessionStorage / Flöw | Oturum kimliği ve başlangıç zamanı, Flüsh analitiği | **İ: analitik** | Sekme oturumu sona erince veya analitik izni geri alınca |
| `_ga`, `_ga_*` (olası) | HTTP çerezi / Google Analytics | Google Analytics ölçümü | **İ: analitik** | **Canlı gözlemle doğrulanmalı**; kodda sabit süre bulunmuyor |

Eski kullanıcıların `thefloew.customRss.v1` **gerçek HTTP çerezi** mevcutsa uygulama bunu bir defa okuyup localStorage'a taşıyarak çerezi siliyor. Bu çerez yeni kullanıcıda yeniden oluşturulmak üzere kullanılmıyor. Geçmişteki gerçek çerez ile yeni yerel depolama anahtarı birbirinden ayrı kaydedilmeli.

## D. Hukuk bürosuna gönderilecek teknik karar soruları

1. **Kullanıcının açık seçimi:** A grubundaki ayarların, yalnızca kullanıcı ayarı değiştirdiğinde saklanması, talep edilen işlev istisnası kapsamında değerlendirilebilir mi? Mevcut varsayılan değerlerin saklanması gerekiyorsa hangi alanlar?
2. **Okuma geçmişi:** `recentSeen` cihazda yalnızca haber tekrarını azaltmak için, sunucuya özel haber geçmişi aktarılmadan 6 saatlik etkiyle çalışıyor. Zorunlu işlev mi, isteğe bağlı tercih mi? Rıza gerekiyorsa aynı haberi tekrar göstermeden, kimliksiz bir alternatif kullanılabilir mi?
3. **Teknik önbellek:** Haber, piyasa, Flöra modeli ve reklam kataloğu önbelleklerinin hangi sınırlarla temel hizmet için gerekli sayılabileceği.
4. **Saklama sınırı:** Süresiz localStorage tercihlerinin, kullanıcı kaydedilmiş tercihi geri alana veya cihaz verisi silinene kadar tutulması ölçülü mü? Son görülen haberler ve önbelleklerde fiziksel temizleme zorunluluğu var mı?
5. **Rıza ispatı:** Tarayıcıdaki son 20 tarihli karar, kullanıcının istemesiyle silinebilir ve sunucu açısından tek başına doğrulanamaz. Hukuk bürosu sunucu tarafında, veri minimizasyonuyla tasarlanmış ayrı bir rıza makbuzu gerekli görüyor mu?
6. **Üçüncü taraflar ve reklam:** Google Analytics ve Google reklam sinyallerinin ayrımı, varsa Cloudflare tarafından konulan güvenlik çerezleri, tarayıcıdan görülen üçüncü taraf çerezleri ve bunların gerçek sürelerinin canlı ortamdan doğrulanması.
7. **Genel kapsam:** Kullanıcı oturumu açılan Flüsh yönetici portalı ve diğer alt alan adları da aynı çerez politikası kapsamına giriyor mu, yoksa ayrıca envanter mi gerektiriyor?

## Uygulama kararı ve sınırlar

- Hukuk bürosu metninde **tek karakter değişiklik yapılmaz**. Onay gerektiren yerler teknik envanterde izlenir.
- G1 tercih anahtarları **analitik/reklam iznine bağlanmaz**. Böylece reddeden kullanıcı da kaynak, kategori, erişilebilirlik ve kaydedilen haber işlevlerini kullanabilir.
- `recentSeen` ile teknik önbellekler hakkında hukuki karar verilene kadar yeni bir “zorunlu” beyanı yapılmaz.
- Çerez tablosu, sağlayıcı ve gerçek saklama sürelerinin canlı gözlemi tamamlanmadan nihai diye sunulmaz.
- Bu inceleme yalnızca kaynak koduyla saptanabilen ana Flöw uygulaması içindir; canlı tarayıcı, Worker, Cloudflare ve üçüncü tarafların yerleştirdiği çerezler ayrıca kontrol edilmelidir.
