# Skill: Faz 3 — ManyChat/n8n Tabanlı Geri Kazanım, Raporlama ve SaaS Hazırlığı

## Amaç
Bu fazda Faz 2’de kurulan ManyChat → n8n → Supabase → Dashboard mimarisi kullanılarak müşteri geri kazanım, otomatik hatırlatma, kampanya ve raporlama katmanı güçlendirilir.

Temel mimari değişmez:

ManyChat → n8n → Supabase → Dashboard

## Faz Sonu Hedefi
Randevusu geçmiş müşteriler Supabase’de takip edilir. n8n 30/50/75 gün kurallarına göre ManyChat üzerinden hatırlatma, geri kazanım ve kampanya mesajlarını tetikler. Dashboard hangi müşteriye hangi aksiyonun gönderildiğini ve geri dönüş olup olmadığını gösterir.

## Customer Lifecycle
Lifecycle şu yollarla başlar:
- Randevu tamamlandı.
- İşletme geçmiş müşteriyi manuel ekledi.
- ManyChat/n8n ile eski müşteri sisteme aktarıldı.

Ana tarih:
- customers.last_appointment_date

Geçen güne göre durum:
- 0-29 gün: aktif takip
- 30-49 gün: hatırlatma dönemi
- 50-74 gün: geri kazanım dönemi
- 75+ gün: kampanya / yüksek risk

## 30 / 50 / 75 Gün Otomasyonları
### 30. Gün
event_type:
- reminder_30

Mesaj amacı:
Nazik bakım / kontrol / tekrar randevu hatırlatması.

### 50. Gün
event_type:
- winback_50

Mesaj amacı:
Uzun süredir gelmeyen müşteriyi tekrar aktive etmek.

### 75. Gün
event_type:
- campaign_75

Mesaj amacı:
Kaybolma riski yüksek müşteriyi kampanya ile geri getirmek.

## n8n Daily Lifecycle Checker
Akış:
1. Cron node günlük çalışır.
2. Supabase customers tablosu okunur.
3. last_appointment_date üzerinden gün farkı hesaplanır.
4. customer_lifecycle_events kontrol edilir.
5. Eğer 30+ gün ve reminder_30 yoksa ManyChat reminder flow tetiklenir.
6. Eğer 50+ gün ve winback_50 yoksa ManyChat winback flow tetiklenir.
7. Eğer 75+ gün ve campaign_75 yoksa ManyChat campaign flow tetiklenir.
8. Her gönderimden sonra customer_lifecycle_events insert edilir.
9. event_logs içine kayıt atılır.

## ManyChat Trigger Payload
n8n’den ManyChat’e gönderilecek örnek payload:

```json
{
  "subscriber_id": "manychat_subscriber_id",
  "phone": "+905321112233",
  "flow_type": "reminder_30",
  "customer_name": "Ayşe Yılmaz",
  "last_appointment_date": "2026-03-12",
  "service_name": "Protez Tırnak"
}
```

İlk MVP’de gerçek ManyChat trigger hazır değilse n8n içinde mock HTTP/log node kullanılabilir. Mimari ManyChat trigger’a hazır kalmalıdır.

## Customer Lifecycle Events
Kullanılacak tablo:
- customer_lifecycle_events

Mevcut alanlar:
- customer_id
- event_type
- sent_at

Desteklenecek event_type:
- reminder_30
- winback_50
- campaign_75
- rebooked
- no_response

Dashboard’da gösterilecekler:
- 30 gün hatırlatma gönderildi mi?
- 50 gün geri kazanım mesajı gönderildi mi?
- 75 gün kampanya mesajı gönderildi mi?
- Müşteri yeniden randevu aldı mı?

## Rebooking Mantığı
Müşteri yeniden randevu alırsa:
1. appointments tablosuna yeni kayıt girer.
2. customer.last_appointment_date yeni randevu tarihiyle güncellenir.
3. customer_lifecycle_events içine rebooked event yazılır.
4. event_logs yazılır.
5. Dashboard’da sayaç sıfırlanır.

## Manuel Müşteri Ekleme
Faz 1 sonunda eklenen manuel müşteri ekleme özelliği Faz 3’te lifecycle’a dahil edilmelidir.
- customers tablosuna kayıt atılır.
- last_appointment_date üzerinden otomasyon durumları hesaplanır.
- n8n daily workflow bu müşterileri de tarar.

## Revenue Tracking
Randevu tamamlandıktan sonra veya manuel ödeme girildiğinde revenue_records tablosu güncellenmelidir.

Kullanılacak alanlar:
- appointment_id
- amount
- created_at

İleride eklenebilir:
- customer_id
- business_id
- service_name
- payment_status
- currency

## Raporlar
Dashboard raporları Supabase state üzerinden hesaplanmalıdır:
- toplam lead
- kanal bazlı lead dağılımı
- toplam randevu
- dönüşüm oranı
- iptal oranı
- aktif müşteri
- 30 gün hatırlatma gönderilen müşteri
- 50 gün geri kazanım mesajı gönderilen müşteri
- 75 gün kampanya mesajı gönderilen müşteri
- geri kazanılan müşteri
- toplam ciro
- kanal bazlı randevu dönüşümü
- en iyi kanal
- en çok talep edilen hizmet

## ManyChat Attribution
İleride şu alanlar eklenebilir:
- manychat_subscriber_id
- manychat_flow_id
- source_platform
- last_channel

Bu sayede hangi ManyChat flow’unun daha çok randevuya dönüştürdüğü ölçülebilir.

## SaaS Hazırlığı
- Her ana tabloda business_id olmalıdır.
- n8n workflow’larında business_id payload’dan gelmelidir.
- Dashboard sadece ilgili business_id verisini göstermelidir.
- Demo business_id sabit kalabilir:
  11111111-1111-1111-1111-111111111111

İleride:
- Supabase Auth
- business_users
- RLS policies
- tenant onboarding
- role-based access

eklenebilir.

## n8n Workflow Önerileri
### Daily Lifecycle Checker
Cron → customers oku → gün farkı hesapla → lifecycle event kontrol et → ManyChat trigger → lifecycle event insert → event log

### Rebooked Customer Handler
Webhook → customer bul → appointment insert → last_appointment_date update → rebooked event → event log

### Revenue Entry Handler
Manual dashboard action veya appointment completed → revenue_record insert → reports update

### Campaign Performance Summary
Weekly cron → lifecycle_events + appointments + revenue oku → performans hesapla

## Bu Fazda Yapılmayacaklar
- Full ödeme altyapısı
- Faturalandırma
- Production RLS policy
- Custom WhatsApp API geçişi
- Complex AI agent hafızası
- SaaS billing

## Kabul Kriterleri
- Manuel eklenen müşteri lifecycle’a dahil olur.
- 30+ gün müşteriye reminder_30 event oluşur.
- 50+ gün müşteriye winback_50 event oluşur.
- 75+ gün müşteriye campaign_75 event oluşur.
- Aynı event tekrar tekrar oluşmaz.
- ManyChat trigger payload hazırlanır.
- Rebook durumunda sayaç sıfırlanır.
- Dashboard lifecycle eventlerini gösterir.
- Raporlar geri kazanım metriklerini gösterir.
- Revenue kayıtları raporlara yansır.
- business_id mantığı SaaS geçişine hazırdır.

## Claude Code Notu
Dashboard’u baştan yazma. Mevcut Supabase bağlantılı dashboard’u koru. ManyChat gerçek entegrasyonu hazır değilse n8n mock node veya örnek payload ile ilerle.
