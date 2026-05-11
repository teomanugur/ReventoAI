# Skill: Faz 2 — ManyChat → n8n → Supabase → Dashboard

## Amaç
Bu fazda ReventoAI’nin çok kanallı otomasyon katmanı kurulacaktır. Temel mimari:

ManyChat → n8n → Supabase → Dashboard

ManyChat kanal bazlı mesajlaşma ve bot akışlarını yönetir. n8n veriyi normalize eder, iş kurallarını uygular ve Supabase’e yazar. Supabase merkezi veri kaynağıdır. Dashboard sadece Supabase’den okuyarak işletmeye canlı takip ekranı sunar.

## Faz Sonu Hedefi
Bir müşteri WhatsApp, Instagram DM, form veya web chatbot akışından geldiğinde ManyChat/n8n üzerinden Supabase’e lead olarak yazılmalı ve dashboard’da görünmelidir. Randevu isteği varsa uygun slotlar önerilmeli, seçilen slot appointment’a dönüşmeli ve dashboard güncellenmelidir.

## Roller
- ManyChat: WhatsApp / Instagram DM / form sonrası WhatsApp akışı / bot konuşması
- n8n: webhook, normalize, duplicate kontrolü, Supabase insert/update, event log
- Supabase: leads, messages, slots, appointments, customers, event_logs merkezi veri kaynağı
- Dashboard: Supabase verisini gösterir, manuel aksiyonları Supabase’e yazar

## ManyChat’ten n8n’e Standart Payload
ManyChat External Request ile n8n webhook'una şu formatta veri gönderilmelidir:

```json
{
  "business_id": "11111111-1111-1111-1111-111111111111",
  "source_platform": "whatsapp",
  "external_contact_id": "manychat-contact-id",
  "full_name": "Ayşe Yılmaz",
  "phone": "+905321112233",
  "instagram_username": "aysebeauty",
  "message_text": "Protez tırnak fiyatı nedir?",
  "service_interest": "Protez Tırnak",
  "intent": "appointment_request",
  "manychat_flow_id": "flow_123",
  "manychat_subscriber_id": "subscriber_123"
}
```

## Supabase’e Yazılacak Lead Alanları
Mevcut `leads` tablosuna uygun alanlar kullanılmalıdır:
- business_id
- name
- phone
- channel
- service_interest
- lead_status
- last_message

ManyChat’ten gelen:
- `full_name` → `name`
- `source_platform` → `channel`
- `message_text` → `last_message`

## n8n Workflow 1 — Lead Capture
Akış:
1. Webhook node ManyChat payload’ını alır.
2. Required field kontrolü yapılır.
3. Telefon normalize edilir.
4. Aynı business_id + phone var mı kontrol edilir.
5. Varsa lead update edilir, yoksa lead insert edilir.
6. lead_messages veya event_logs içine mesaj kaydedilir.
7. Dashboard’un okuyacağı status güncellenir.
8. ManyChat’e success response döner.

Lead status:
- new
- contacted
- engaged
- offered_slots
- appointment_created
- no_response
- appointment_cancelled

## n8n Workflow 2 — Slot Request
Amaç: Randevu isteyen müşteriye uygun slotları döndürmek.

Akış:
1. ManyChat randevu isteğini n8n’e gönderir.
2. n8n Supabase `availability_slots` tablosundan `status = available` slotları çeker.
3. İlk 3-5 slot formatlanır.
4. ManyChat’e JSON olarak döndürülür.

Response örneği:
```json
{
  "success": true,
  "slots": [
    {
      "slot_id": "uuid",
      "label": "Yarın 13:00",
      "date": "2026-04-26",
      "start_time": "13:00"
    }
  ]
}
```

## n8n Workflow 3 — Appointment Create
Akış:
1. ManyChat seçilen slot_id ve lead bilgisini n8n’e gönderir.
2. n8n slot hâlâ available mı kontrol eder.
3. appointments tablosuna kayıt atar.
4. availability_slots status = booked yapar.
5. leads lead_status = appointment_created yapar.
6. event_logs içine appointment_created ve slot_booked eventleri yazar.
7. ManyChat’e randevu onayı döner.

## n8n Workflow 4 — Appointment Cancel
Akış:
1. ManyChat veya dashboard iptal event’i gönderir.
2. appointment status = cancelled yapılır.
3. slot status = available yapılır.
4. lead status = appointment_cancelled yapılır.
5. event_logs içine appointment_cancelled ve slot_reopened yazılır.

## Dashboard Beklentisi
Dashboard doğrudan ManyChat ile konuşmaz. Sadece Supabase’den veri çeker:
- Potansiyel Müşteriler → leads
- Randevular → appointments
- Müsait Slotlar → availability_slots
- Timeline → event_logs
- Müşteriler → customers

## Event Log
Her kritik aksiyon event_logs tablosuna yazılmalıdır:
- lead_created
- lead_updated
- message_received
- first_contact_sent
- slots_offered
- appointment_created
- appointment_cancelled
- slot_booked
- slot_reopened

## Deduplication
İlk MVP için basit kural:
1. business_id + phone eşleşiyorsa mevcut lead update edilir.
2. Telefon yoksa business_id + channel + external_contact_id ileride kullanılabilir.
3. Eşleşme yoksa yeni lead insert edilir.

## Bu Fazda Yapılmayacaklar
- Custom WhatsApp Business API yazma
- Instagram API production approval süreci
- Gelişmiş AI agent hafızası
- Multi-tenant auth
- Ödeme sistemi
- SaaS billing

## Kabul Kriterleri
- ManyChat test payload’ı n8n’e gelir.
- n8n Supabase’e lead yazar.
- Dashboard’da yeni lead görünür.
- Lead status akışa göre güncellenir.
- Uygun slotlar Supabase’den okunur.
- Slot seçimi appointment oluşturur.
- Appointment oluşunca slot booked olur.
- İptal slotu tekrar available yapar.
- Event timeline oluşur.

## Claude Code Notu
Dashboard’u baştan yazma. Mevcut Supabase bağlantılı dashboard’u koru. Bu fazda öncelik ManyChat webhook formatı, n8n workflow tasarımı ve Supabase yazma/okuma akışıdır.
