# Appointments API

Randevuları JSON dosyasında saklayan, Express 5 ile yazılmış küçük bir REST API. Uygulama şu anda yerel geliştirme ve öğrenme amacıyla hazırlanmıştır; veritabanı, kimlik doğrulama veya istek doğrulama katmanı içermez.

## Gereksinimler

- Node.js 18 veya üzeri
- npm

## Kurulum ve çalıştırma

```bash
git clone https://github.com/furkan-culha/appointments-api.git
cd appointments-api
npm ci
npm run dev
```

Sunucu `http://localhost:3000` adresinde başlar. Geliştirme sunucusu `nodemon` ile çalışır. Port, `server.js` içinde sabit olarak `3000` değerine ayarlanmıştır.

## Veri saklama

Başlangıç verileri `data/db.json` dosyasından okunur. Ekleme ve güncelleme işlemleri veriyi bu dosyaya yazmaya çalışır. Uygulama veriyi başlangıçta belleğe aldığı için, dışarıdan yapılan dosya değişiklikleri sunucu yeniden başlatılmadan yüklenmez. Mevcut yazma yardımcı fonksiyonu `writeFileSync` çağrısına callback verdiğinden yazma işlemleri çalışma anında hata verir; bu nedenle oluşturma ve güncelleme şu haliyle çalışmayabilir.

Randevu nesneleri örnek olarak şu alanları kullanır:

```json
{
  "id": "appointment-id",
  "patient": {
    "name": "Örnek Hasta",
    "tcNo": "10000000146",
    "phone": "0500 000 00 00",
    "gender": "Belirtilmemiş",
    "age": 30
  },
  "doctor": "Örnek Doktor",
  "department": "Dahiliye",
  "appointment_type": "routine",
  "status": "pending",
  "notes": "Kontrol randevusu",
  "date": 1736269200000,
  "createdAt": 1736182800000,
  "updatedAt": 1736186400000
}
```

`date`, `createdAt` ve `updatedAt` örnek verilerde Unix zaman damgası (milisaniye) olarak tutulur. Oluşturma isteğinde `id` ve zaman alanlarını sunucu üretir; mevcut uygulama oluşturma sırasında `updateAt` (tek “d”) alan adını kullanmaktadır.

## API uçları

Tüm uçların öneki `/api/appointments` şeklindedir. Yanıt gövdeleri JSON’dur.

| Yöntem | Yol | Açıklama |
| --- | --- | --- |
| `GET` | `/api/appointments` | Tüm randevuları listeler. |
| `GET` | `/api/appointments/:id` | ID ile tek randevuyu getirir. Bulunamadığında `404` döner. |
| `GET` | `/api/appointments/doctor/:doctor_name` | Doktora göre filtreleme için tanımlanmış route. Mevcut controller, route parametresi yerine `?name=` sorgu parametresini okuduğundan şu haliyle beklenen şekilde çalışmaz. |
| `POST` | `/api/appointments` | Randevu oluşturmak için tanımlanmıştır; mevcut dosya yazma hatası nedeniyle şu haliyle çalışmayabilir. Controller `id`, `createdAt` ve `updateAt` alanlarını eklemeyi amaçlar. |
| `PATCH` | `/api/appointments/:id` | Randevuyu kısmen güncellemek için tanımlanmıştır; mevcut dosya yazma hatası ve yanıttaki değişken hatası nedeniyle şu haliyle çalışmayabilir. |
| `DELETE` | — | Silme işlemi controller’da yazılı olsa da router’da `DELETE` endpoint’i tanımlı değildir. |

### Randevu oluşturma isteği örneği

Aşağıdaki istek gövdesi beklenen alanları gösterir. Mevcut dosya yazma hatası giderilmeden isteğin başarıyla tamamlanması beklenmemelidir.

```bash
curl -X POST http://localhost:3000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "patient": {
      "name": "Örnek Hasta",
      "tcNo": "10000000146",
      "phone": "0500 000 00 00",
      "gender": "Belirtilmemiş",
      "age": 30
    },
    "doctor": "Örnek Doktor",
    "department": "Dahiliye",
    "appointment_type": "routine",
    "status": "pending",
    "notes": "Kontrol randevusu",
    "date": 1736269200000
  }'
```

### Randevu listesini alma örneği

```bash
curl http://localhost:3000/api/appointments
```

Liste yanıtında `message`, `resuts` ve `data` alanları bulunur. `resuts` alan adı mevcut uygulamadaki yazımıyla verilmiştir.

## Bilinen sınırlamalar

- `utils/write.js`, `fs.writeFileSync` fonksiyonuna callback aktarır. Senkron API callback kabul etmediğinden `POST` ve `PATCH` isteklerinin yazma adımı hata verir.
- API istekleri doğrulanmaz; zorunlu alanlar ve veri biçimleri kontrol edilmez.
- Kimlik doğrulama veya yetkilendirme yoktur.
- Doktor filtresi route parametresini değil, `name` sorgu parametresini bekler.
- `PATCH` işlemi kayıt bulunamadığında kontrol yapmaz ve yanıtında tanımlanmamış `updatedAppointment` değişkenini kullanır; bu nedenle istek hata ile sonuçlanabilir.
- Silme controller’ı mevcut olsa da silme route’u eklenmemiştir; controller ayrıca `const` ile tanımlanan diziyi yeniden atamaya çalışır.
- Veri JSON dosyasında tutulur; eşzamanlı yazma ve çoklu sunucu kullanımı için uygun bir kalıcı veri katmanı değildir.

## Proje yapısı

```text
appointments-api/
├── controllers/index.js   # Randevu işlemleri
├── data/db.json           # Başlangıç ve yerel veri dosyası
├── middleware/logger.js   # İstekleri konsola yazdırır
├── routes/index.js        # API route tanımları
├── utils/write.js         # JSON dosyasına yazma yardımcı fonksiyonu
├── server.js              # Express sunucusu
├── package.json
└── package-lock.json
```

## Lisans

`package.json` dosyasında proje lisansı `ISC` olarak belirtilmiştir.


