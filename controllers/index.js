const fs = require("fs");
const crypto = require("crypto");
const write = require("../utils/write");
/*
 ! Controller
 * iş mantığı (business logic) içeren fonksiyonlardır
 * HTTP isteğini alır (req)
 * Gerekli işlemleri yapar (okuma,yazma,güncelleme,silme)
 * HTTP yanıtı döndürür (res)
*/

// randevu verilerini json dosyasından al
const appointments = JSON.parse(
  fs.readFileSync(`${__dirname}/../data/db.json`, "utf-8"),
);

exports.getAllAppointments = (req, res) => {
  res
    .status(200)
    .json({
      message: "Randevular listelendi",
      resuts: appointments.length,
      data: appointments,
    });
};

exports.getAppointmentsByDoctor = (req, res) => {
  // arama paramtresi olarak gelen doktor ismine eriş
  const { name } = req.query;

  // doktor ismi gelmediyse hata dönder
  if (!name?.trim())
    return res.status(404).json({ message: "Doktor bulunamadı" });

  // doktora ait randevuları listele
  const filtred = appointments.filter((i) => i.doctor === name);

  res
    .status(200)
    .json({
      message: "Randevular listelendi",
      results: filtred.length,
      data: filtred,
    });
};

exports.getAppointmentDetail = (req, res) => {
  // url deki id parametresine eriş
  const { id } = req.params;

  //randevular arasından id ile eşleşeni bul
  const appointment = appointments.find((i) => i.id === id);

  // randevu bulunamadıysa
  if (!appointment)
    return res.status(404).json({ message: "Randevu bulunamadı" });

  // client a yanıt gönder
  res.status(200).json({ message: "Data bulundu", data: appointment });
};

exports.createAppointment = (req, res) => {
  // backendin oluşturması gerekn verileri hazırla
  const id = crypto.randomUUID();
  const createdAt = new Date().getTime();
  const updateAt = new Date().getTime();
  // body ile gelen verilerin içerisinde yukarıdaki verileri ekle
  const newAppointment = { ...req.body, id, createdAt, updateAt };

  // yeni randevuyu randevular listesine ekle
  appointments.push(newAppointment);

  // json dosyasını güncelle
  write(appointments);

  //. client a yanıt önder
  res
    .status(200)
    .json({ message: "Randevu oluşturuldu", data: newAppointment });
};

exports.updateAppointment = (req, res) => {
// url de güncellencek randeuvun id sine eriş
const {id} = req.params

// id si bilinen randedvunun dizideki sırasını bul
const index = appointments.findIndex((i) => i.id === id)

 //  isteğin body kısmında gelen veriler ile randevu nesnesini güncelle
  const updated = { ...appointments[index], ...req.body, updatedAt: new Date().getTime() };
  // dizideki elemanı güncelle
 appointments[index] = updated
  // json dosyasını güncelle
  write(appointments)

  // client a yanıt gönder
  res.status(200)
  .json({message: "Randevu güncellendi", data:updatedAppointment})
};

exports.deleteAppointment = (req, res) => {
 // silinecek randevunun id sine eriş
 const {id} = req.params

 // id si bilinen randevuyu diziden kaldır
 appointments = appointments.filter((i) => i.id !== id)

 // db json ı güncelle
 write(appointments)

 res.status(204).json({message: "Randevu kaldırıldı "})
};
