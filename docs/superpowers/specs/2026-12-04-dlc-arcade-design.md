# Pawsport Arcade — DLC alt yapısı ve beş mini oyun (tasarım)

Tarih: 2026-12-04 · Durum: onay bekliyor

## Neden

Steam çıkışından sonraki büyük güncellemede satılacak bir mini oyun DLC'si. Oyuncu, masaüstünde yaşayan **kendi kedileriyle** beş mini oyun oynar. Alt yapı, ileride yeni DLC paketleri eklemeyi de kolaylaştırmalı.

## Hedefler

- Menüde (hub) ayrı bir **DLC** sekmesi. Beş oyun bu sekmenin içinde listelenir.
- Oyunlar **masaüstünde**, gerçek kedilerle oynanır: oyuncu hangi kedisinin oynayacağını seçer. O kedi oyuna "gider", oyun bitince kaldığı yere geri döner.
- DLC dosyaları **ayrı bir klasör** olarak gelir ve Steam'de sadece satın alanın bilgisayarına iner (B yolu).
- Geliştirme sırasında her şey açıktır, test için satın alma gerekmez.
- Oyunların hepsi 10 dili destekler (mevcut `CatI18n` sistemiyle).

## Oyunlar (ilk paket)

| # | Oyun | Kısaca |
|---|------|--------|
| 1 | Uçak | Düz Jetpack Joyride tarzı. Kedi soldan gelen uçağa biner, ekran boyunca uçar, engellerden kaçar, güçlendirme toplar. |
| 2 | Kule savunması | Kedi masaüstündeki bir kulenin tepesinde. Düşmanlar sağdan gelir, dalgalar arasında kule geliştirilir. |
| 3 | Worms tarzı bombalama | Bizim kediler rakip kedilere karşı, sıra tabanlı. Açı ve güç ayarlanır. Kimse ölmez: toz bulutu, "puf", bayılıp kaçma. |
| 4 | Sonsuz koşu | Kedi koşar, zıplar, kayar. |
| 5 | Balık tutma | Sakin, zamanlama oyunu. Koleksiyon defteri tutulur. |

Oyunların ayrıntılı tasarımı her biri yapılırken ayrıca konuşulacak. Bu belge alt yapıyı ve ilk oyunu (uçak) kapsar.

## Hedef dışı

- Çok oyunculu, çevrim içi skor tabloları (şimdilik yok).
- Ana oyunda var olan mini oyunları (kazı kazan, hafıza vb.) DLC'ye taşımak.
- Steam Inventory / pazar entegrasyonu.

## Olmaması gerekenler (başarısızlık sayılır)

- DLC yokken veya DLC klasörü bozukken ana oyunun etkilenmesi, çökmesi.
- Oyun bittikten sonra pencerenin tıklamaları yutmaya devam etmesi (masaüstü kullanılamaz hale gelir).
- Kedinin oyundan sonra kaybolması ya da yanlış yerde, yanlış durumda kalması.
- Şiddet ya da her yaşa uygun olmayan içerik (oyun her yaşa uygun kalmalı).
- Satın almayan oyuncunun DLC dosyalarına sahip olması.

## Kısıtlar

- Electron. Tek, şeffaf, her zaman üstte duran, tıklamaları arkaya geçiren bir pencere (`setIgnoreMouseEvents(true, {forward:true})`). Tıklama yakalama `bridge.setIgnore()` ile açılıp kapanıyor.
- Steam bağlantısı `steamworks.js` ile yapılıyor (`main.js`). Steam olmadan da oyun çalışmalı.
- Ekonomi `window.CatLife` (`L`) üzerinden. Kalıcı veriler `L.extra` altında saklanıyor.
- Commit'lerde atıf satırı yok; kimlik chaivetta.

## Yaklaşımlar

**A — Oyunlar ana oyunun içinde, Steam onayıyla kilit açılır.** En basit yol, tek paket. Dosyalar herkeste olduğu için kilit kolayca kırılabilir.

**B — Ayrı DLC klasörü, sadece sahibine iner (seçilen).** Her paket `dlc/<paket>/` altında. Ana oyun açılışta klasörü arar, Steam'e sahiplik sorar, onay varsa oyunları yükler. Steamworks'te ayrı bir depo ayarı gerekir (çıkışta bir kere yapılır). Yeni paket eklemek, yeni bir klasör eklemek kadar kolay.

Kaira B'yi seçti: emek korunsun, satın almayanda dosyalar hiç olmasın.

## Tasarım

### 1. Paket klasörü

```
dlc/
  arcade/
    manifest.json      { "id": "arcade", "appId": 0, "version": 1, "games": ["plane", "tower", "bombs", "runner", "fishing"] }
    i18n.js            oyunların metinleri, 10 dil (CatI18n.pack)
    games/plane.js     her oyun kendi dosyası
    games/…
    art/…              gerekiyorsa resimler, sesler
```

`appId`, Steamworks'te DLC oluşturulunca yazılacak (şimdilik 0).

### 2. Yükleyici (main.js)

- DLC kökü: geliştirmede depodaki `dlc/`, paketlenmiş oyunda çalıştırılabilir dosyanın yanındaki `dlc/` (Steam deposu buraya kurar).
- Her `manifest.json` okunur. Sahiplik:
  - `!app.isPackaged` (geliştirme): her zaman sahip.
  - Steam açıksa: `steam.apps.isDlcInstalled(appId)` (steamworks.js'te var; sahiplik + kurulu mu birlikte kontrol eder).
  - Steam yoksa ve paketlenmişse: kilitli.
- IPC `dlc:list` → `[{ id, version, owned, games, base }]`. `base`, renderer'ın `<script>` etiketiyle yükleyeceği `file://` yolu. Sahip olunmayan paketler de listelenir (kilitli göstermek için), ama dosyaları yüklenmez.
- Bozuk ya da eksik manifest sessizce atlanır ve log'a yazılır.
- `build.files` DLC klasörünü ana pakete **almaz**. DLC, ayrı Steam deposu olarak yüklenir.

### 3. Kayıt (renderer)

Yeni dosya `src/dlc.js` → `window.PawsportDLC`:

```js
PawsportDLC.register({
  id: "plane", pack: "arcade", icon: "✈️",
  name: () => CatI18n.t("Sky ride"),            // menüde görünen ad
  blurb: () => CatI18n.t("…"),
  start(ctx) { … return { update(dt), render(g), key(e), pointer(e), end() } },
});
```

Açılışta `dlc:list` istenir. Sahip olunan paketlerin `i18n.js` ve oyun dosyaları sırayla yüklenir. Bir oyun dosyası hata verirse o oyun "yüklenemedi" olarak işaretlenir, diğerleri çalışmaya devam eder.

### 4. Menü sekmesi

- `hub.js` → yeni grup `["dlc", "🕹️", "DLC", "DLC", ["arcade"]]`. Ayarlar'dan önce durur.
- `arcade` sayfası (yeni panel `src/arcade.js` + mevcut `.mk` stili):
  - **Paket sahibiyse:** beş oyun kartı (ikon, ad, kısa açıklama, en iyi skor, "Oyna").
  - **Paket yoksa:** kartlar soluk, kilit simgeli; altta "Pawsport Arcade ile açılır" yazısı ve Steam mağaza düğmesi (`steam://store/<appId>`).
- "Oyna" → kedi seçme penceresi (evdeki kediler; parkta, işte veya misafirlikte olanlar seçilemez) → oyun başlar, menü kapanır.

### 5. Oyun çalışma ortamı (ctx)

Oyuna verilen nesne:

- `ctx.cat`: seçilen kedi. Kedinin `arcadeOff = true` işareti, dünyadaki davranışını durdurur ve onu dünyada gizler (işteki kedilerin `jobOff`'u gibi). Oyun kediyi kendisi çizer.
- `ctx.drawCat(g, x, y, opts)`: kediyi kendi tüyü, kostümü ve boyutuyla çizer (mevcut sprite/`portrait` koduyla). Duruşlar: koşma, zıplama, oturma, binme.
- `ctx.W`, `ctx.H`, `ctx.floor`, `ctx.scale`: dünyanın ölçüleri.
- Tam ekran bir oyun tuvali (`<canvas class="arcade-stage">`) dünya tuvalinin üstünde.
- **Girdi yakalama:** oyun süresince `bridge.setIgnore(false)` zorlanır (hover mantığı bunu geri açamaz). `Esc` veya köşedeki × düğmesi oyunu her zaman bitirir. Oyun hangi yoldan biterse bitsin (hata dahil), tıklama geçirme eski haline döner.
- `ctx.sound.meow()`, `ctx.sound.purr()`, `ctx.sfx(name)`: sesler.
- `ctx.reward({ coins, xp })`: ödüller ana ekonomiye gider (sınır için aşağıya bakın).
- `ctx.save` / `ctx.load`: `L.extra.dlc[gameId]` (en iyi skor, koleksiyon, kule geliştirmeleri).
- `ctx.achievement(id)`: Steam başarımı.
- `ctx.end(result)`: oyunu bitirir.

**Oyun bitince:** tuval kaldırılır, `arcadeOff` silinir. Kedi eski yerine `"happy"` durumunda döner, biraz da yorulur. Kısa bir sonuç kutusu gösterilir: skor, ödül, rekor.

**Dünya oyun sırasında:** diğer kediler gezmeye devam eder ama oyun tuvali onların üstündedir. Uyku, açlık gibi değerler normal işler. Oyun açıkken bildirimler (dilekler, misafirler) sırada bekler.

### 6. İlk oyun: Uçak (alt yapının sınavı)

- Kedi ekranın solunda uçağa biner. Basılı tut → yükselir, bırak → alçalır (Jetpack Joyride).
- Ekran sola doğru kayar. Engeller: kuşlar, bulutlar, uçurtma ipleri. Toplananlar: balık (coin), mıknatıs, kalkan, turbo.
- Hız zamanla artar. Bir çarpma = düşüş, kalkan varsa kalkan gider.
- Skor = mesafe. Balıklar coin olur.
- Görsel dil mevcut pixel stiliyle aynı (kahverengi çerçeve, sıcak renkler).

## Builder'a bırakılanlar (Claude'un kararları, Kaira düzeltebilir)

- **Ödüller:** DLC oyunlarında 15 dakikalık bekleme yok (parası ödenmiş içerik). Ama ana ekonomi bozulmasın diye oyun başına günlük coin sınırı var (ilk değer: oyun başına günde 150🪙). XP sınırsız.
- **Giriş ücreti:** yok.
- **Yorgunluk:** oyundan sonra kedi biraz yorulur (mevcut ihtiyaç değerlerinden uygun olanı kullanılır). Çok yorgun kedi "sonra oynayalım" der ve seçilemez.
- **Hangi ekran:** oyunlar, oyunun açık olduğu (ana) ekranda oynanır.
- Dosya ve fonksiyon adları, çizim ayrıntıları, zorluk eğrisi.

## Test

- Birim: manifest okuma (bozuk/eksik), sahiplik mantığı (geliştirme / Steam var / Steam yok).
- Tarayıcı testleri (mevcut Playwright düzeni): DLC sekmesi açılıyor, kilitli görünüm, oyun başlıyor, Esc ile bitiyor, tıklama geçirme geri dönüyor, kedi geri geliyor, ödül yazılıyor, oyun dosyası hata verirse ana oyun çalışmaya devam ediyor.
- Sahip olmama senaryosu: geliştirmede `PAWSPORT_DLC_LOCKED=1` ortam değişkeniyle kilitli görünüm test edilir.

## Çıkış öncesi (Kaira ile birlikte)

- Steamworks: DLC uygulaması oluşturulacak, `appId` manifeste yazılacak.
- Steamworks: DLC için ayrı depo; `dlc/arcade/` bu depoya yüklenecek.
- Mağaza sayfası: DLC açıklaması, ekran görüntüleri, 10 dil.
