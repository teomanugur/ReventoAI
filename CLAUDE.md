# CLAUDE.md — ReventoAI

## Proje Tanımı
ReventoAI, hizmet sektöründeki işletmeler için geliştirilen AI destekli çok kanallı lead yönetimi, randevu otomasyonu ve müşteri geri kazanım sistemidir.

Ürün, işletmelere farklı platformlardan ulaşan potansiyel müşterileri tek dashboard üzerinde toplar. WhatsApp, Instagram DM, Telegram, web chatbot ve form gibi kanallardan gelen lead'ler ortak bir veri modeline dönüştürülür. Sistem, müşteriye geldiği kanal üzerinden hızlıca yanıt verir, uygun randevu slotlarını önerir, randevu oluşturur, iptal / hatırlatma / geri kazanım süreçlerini otomatik yönetir ve işletmeye performans ile ciro takibi sunar.

Bu ürün klasik bir CRM değildir. Ana mantık:
- çok kanallı lead yakalama
- kanal bazlı chatbot yanıtı
- ortak randevu motoru
- canlı durum takibi
- müşteri yaşam döngüsü ve geri kazanım
- ölçülebilir sonuçlar

## Ürün Vizyonu
İşletmeler için değer önerisi:

“Size hangi kanaldan yazarlarsa yazsınlar, hiçbir potansiyel müşteriyi kaçırmadan hızlıca yanıtlayıp randevuya bağlayan ve eski müşterileri sistematik olarak geri kazandıran AI destekli müşteri takip sistemi.”

## Ana Problem
Hizmet işletmeleri genelde şu sorunları yaşar:
- Instagram DM, WhatsApp, form, web chat ve Telegram mesajları dağınık kalır.
- Potansiyel müşterilere geç dönüş yapılır.
- 3 saat içinde dönüş alamayan lead'lerin önemli kısmı rakibe gider.
- Randevu almak isteyen kişiler unutulur.
- Randevu iptalleri ve müsaitlikler manuel takip edilir.
- Eski müşteriler 30-60 gün içinde tekrar iletişime geçilmezse kaybedilir.
- İşletme hangi kanalın ne kadar randevu ve ciro getirdiğini net göremez.

## Ana Çözüm
ReventoAI şu sistemi kurar:
1. Tüm kanallardan gelen lead'ler tek panelde toplanır.
2. Her lead'in geldiği kaynak net görünür.
3. Lead'e geldiği kanal üzerinden AI destekli ilk yanıt verilir.
4. Sistem uygun randevu slotlarını önerir.
5. Müşteri randevu oluşturur.
6. Slot otomatik kapanır.
7. Randevu dashboard'a düşer.
8. Randevu iptal edilirse slot tekrar açılır.
9. Randevu öncesi hatırlatmalar gönderilir.
10. Randevu sonrası müşteri yaşam döngüsü başlar.
11. 30 / 50 / 75 gün tetiklerine göre müşteri geri kazanılmaya çalışılır.
12. Raporlar sayfası tüm performansı ölçer.

## MVP Stratejisi
MVP'de her şeyi gerçek entegrasyonla başlatma. Önce çalışan ve satılabilir demo kur.

MVP yaklaşımı:
- İlk etapta frontend landing page
- Sonra dashboard iskeleti
- Sonra mock / demo lead akışları
- Sonra randevu motoru
- Sonra n8n + webhook bağlantı hazırlığı
- Sonra hatırlatma ve geri kazanım
- Sonra raporlama ve SaaS hazırlığı

Gerçek Instagram DM ve gelişmiş WhatsApp Business entegrasyonları ilk demo için zorunlu değildir. Ancak mimari bu kanalları destekleyecek şekilde kurulmalıdır.

## Teknik Stack
Önerilen stack:
- Frontend: Next.js 14+ / React / TypeScript / Tailwind CSS
- UI: shadcn/ui, lucide-react, Recharts
- Database: Supabase PostgreSQL
- Auth: Supabase Auth veya ilk MVP'de basit demo auth
- Automation: n8n
- WhatsApp Gateway: Evolution API
- AI: LLM provider abstraction
- Validation: Zod
- Date utilities: date-fns
- Deployment: Vercel veya Railway
- Realtime: Supabase Realtime opsiyonel

## Komutlar
Projede mümkünse şu komutlar desteklenmeli:

```bash
npm install
npm run dev
npm run build
npm run lint
npm run typecheck
```

Gerekirse:

```bash
npm run seed
npm run db:types
npm run db:migrate
```

## Klasör Yapısı
Önerilen yapı:

```text
app/
  page.tsx
  dashboard/
  api/
components/
  landing/
  dashboard/
  ui/
lib/
  utils/
  constants/
  dates/
services/
  leads/
  appointments/
  slots/
  messages/
  lifecycle/
  analytics/
repositories/
  supabase/
types/
  domain.ts
supabase/
  migrations/
  seed/
n8n/
  workflows/
docs/
  product-scope.md
  domain-model.md
  event-flows.md
skills/
  faz-1-landing-ve-dashboard-cekirdegi.md
  faz-2-cok-kanalli-randevu-otomasyonu.md
  faz-3-geri-kazanim-raporlama-saas.md
```

## Mimari Prensip
Bu sistem “tek beyin, çok kanal” mantığıyla kurulmalıdır.

Dış kanallar:
- WhatsApp
- Instagram DM
- Telegram
- Web chatbot
- Form

İç çekirdek:
- lead engine
- message engine
- appointment engine
- slot engine
- lifecycle engine
- analytics engine

Her kanal farklı olabilir ama içeride çalışan mantık ortak olmalıdır.

Yanlış yaklaşım:
- WhatsApp için ayrı sistem
- Instagram için ayrı sistem
- Telegram için ayrı sistem
- Web chat için ayrı sistem

Doğru yaklaşım:
- Kanal adapterleri ayrı
- Business logic ortak
- Dashboard ortak
- Veri modeli ortak

## Veri Akışı
Genel akış:

```text
Kanal mesajı / form submit
→ Channel Adapter
→ Normalize
→ Lead / Message kaydı
→ Status update
→ Event log
→ Chatbot response
→ Slot önerisi
→ Appointment create
→ Dashboard update
```

## Ana Entity'ler
Aşağıdaki domain entity'leri beklenir:

### Business
İşletme hesabı.

Alan örnekleri:
- id
- name
- sector
- timezone
- whatsapp_number
- instagram_handle
- created_at

### Lead
Potansiyel müşteri.

Alan örnekleri:
- id
- business_id
- full_name
- phone
- instagram_username
- telegram_username
- source_platform
- service_interest
- lead_status
- last_message_at
- first_contact_sent_at
- created_at
- updated_at

### LeadMessage
Gelen / giden mesaj kayıtları.

Alan örnekleri:
- id
- business_id
- lead_id
- channel
- direction
- message_text
- raw_payload
- created_at

### AvailabilitySlot
Müsait zaman slotları.

Alan örnekleri:
- id
- business_id
- starts_at
- ends_at
- status
- appointment_id
- created_at

### Appointment
Randevu.

Alan örnekleri:
- id
- business_id
- lead_id
- customer_id
- slot_id
- service_name
- starts_at
- ends_at
- appointment_status
- cancellation_reason
- created_at
- updated_at

### Customer
Randevuya dönüşen müşteri.

Alan örnekleri:
- id
- business_id
- lead_id
- full_name
- phone
- last_appointment_at
- last_service_name
- lifecycle_status
- created_at
- updated_at

### CustomerLifecycleEvent
Randevu sonrası takip ve geri kazanım eventleri.

Alan örnekleri:
- id
- business_id
- customer_id
- event_type
- trigger_day
- status
- sent_at
- appointment_created_after_event
- created_at

### RevenueRecord
Ciro takibi.

Alan örnekleri:
- id
- business_id
- customer_id
- appointment_id
- amount
- currency
- service_name
- payment_status
- paid_at
- created_at

### EventLog
Her kritik olay için kayıt.

Alan örnekleri:
- id
- business_id
- entity_type
- entity_id
- event_type
- metadata
- created_at

## Status Modelleri

### lead_status
- new
- contacted
- engaged
- offered_slots
- appointment_created
- appointment_cancelled
- no_response
- lost

### appointment_status
- scheduled
- confirmed
- cancelled_by_customer
- cancelled_by_business
- completed
- no_show

### slot_status
- available
- reserved
- booked
- cancelled_reopened
- blocked

### lifecycle_status
- active
- waiting_return
- reminder_sent_30
- reactivation_sent_50
- campaign_sent_75
- rebooked
- lost

### message_direction
- incoming
- outgoing

### source_platform
- whatsapp
- instagram_dm
- telegram
- web_chatbot
- form
- manual

## Dashboard Alanları

### Genel Bakış
- toplam lead
- bugün gelen lead
- randevuya dönüşen lead
- bekleyen lead
- yaklaşan randevular
- bu ay ciro
- geri kazanılan müşteri

### Potansiyel Müşteriler
Bu sistemin en önemli alanıdır.

Gösterilecek bilgiler:
- ad / profil / telefon
- kaynak platform
- son mesaj
- ilgilendiği hizmet
- son durum
- ilk iletişim atıldı mı
- slot önerildi mi
- randevuya bağlandı mı
- iptal edildi mi
- son aksiyon zamanı

UI notu:
- Durum rozetleri net olmalı.
- Kaynak platform ikonları kullanılmalı.
- Başarılı durumlar yeşil, devam edenler sarı, problemli durumlar kırmızı, yeni gelenler mavi tonla gösterilebilir.
- Lead detayında timeline görünümü önerilir.

### Müsait Slotlar
- slot ekleme
- slot listeleme
- dolu / boş ayrımı
- randevuya bağlı slotu görme
- iptal sonrası tekrar açılan slotu görme

### Randevular
- yaklaşan randevular
- tamamlanan randevular
- iptal edilen randevular
- müşteri bilgisi
- kanal bilgisi
- hizmet
- ödeme durumu
- iptal aksiyonu

### Müşteriler
- randevusu tamamlanmış kişiler
- son randevu tarihi
- son randevudan beri geçen gün
- hizmet
- ödeme
- 30 / 50 / 75 gün otomasyon durumu
- tekrar randevu aldı mı
- lifecycle timeline

### Raporlar ve Analizler
- tarih filtresi
- toplam lead
- kanal bazlı lead
- toplam randevu
- dönüşüm oranı
- toplam ciro
- geri kazanılan müşteri
- geri kazanılamayan müşteri
- iptal oranı
- en iyi kanal
- en çok talep edilen hizmet

## Chatbot Mantığı
Her kanal için ayrı bir dış kanal adapteri olabilir. Ancak randevu mantığı ortak çalışmalıdır.

Kanal davranışı:
- WhatsApp'tan gelen lead → WhatsApp bot cevap verir.
- Instagram DM'den gelen lead → Instagram DM bot cevap verir.
- Telegram'dan gelen lead → Telegram bot cevap verir.
- Web chatbot'tan gelen lead → Web chat içinde cevap verir.
- Form dolduran lead → izin varsa WhatsApp üzerinden takip başlatılır.

İlk MVP'de gerçek kanallar yerine mock adapterler kullanılabilir.

## Form Lead Mantığı
Form dolduran kişiler için:
- ad
- telefon
- hizmet ilgisi
- not
- iletişim izni

kaydedilmeli.

Formda WhatsApp iletişim onayı olmalı:
“Talebimle ilgili benimle WhatsApp üzerinden iletişime geçilmesini kabul ediyorum.”

## n8n Rolü
n8n sistemi tamamen yönetmemeli. n8n daha çok orkestrasyon ve entegrasyon köprüsü olmalıdır.

n8n görevleri:
- webhook almak
- kanal mesajını yakalamak
- backend API'ye veri göndermek
- chatbot yanıtını tetiklemek
- reminder job tetiklemek
- 30 / 50 / 75 gün geri kazanım tetikleri

Business logic mümkün olduğunca servis katmanında tutulmalıdır.

## API Prensibi
n8n, dashboard ve frontend aynı merkezi API veya service mantığına bağlanmalıdır.

Örnek endpointler:
- POST /api/leads
- POST /api/messages
- POST /api/appointments
- POST /api/appointments/cancel
- GET /api/dashboard/overview
- GET /api/analytics

## Landing Page Prensibi
Landing page ilk satış aracı olacaktır.

Mesaj:
- dağınık lead'leri tek panelde topla
- hızlı cevapla
- randevuya bağla
- müşteriyi unutma
- eski müşteriyi geri kazan
- tüm süreci ölç

Landing page alanları:
- Hero
- Problem
- Çözüm
- Özellikler
- Lead → yanıt → randevu → hatırlatma → geri kazanım akışı
- Manuel sistem vs ReventoAI
- Çeşitli işletme yorumları
- Veriye dayalı etki alanı
- CTA

İlk etapta backend, Flask, email toplama veya form backend'i kurma. Landing page sadece frontend olmalıdır.

## Kod Kuralları
- TypeScript strict mod.
- Magic string kullanma; enum / constant kullan.
- Business logic UI içine gömülmemeli.
- Reusable component mantığı kullanılmalı.
- Date/time işlemlerinde işletme timezone'u dikkate alınmalı.
- Kritik aksiyonlarda event log yazılmalı.
- Aynı webhook iki kez gelirse çift kayıt oluşmamalı.
- Aynı slot iki kişiye satılmamalı.
- Slot iptal edilince tekrar açılmalı.
- Mock mode ile real integration mode ayrılmalı.
- Gerçek API key asla kod içine yazılmamalı.
- UI premium, sade, hızlı anlaşılır olmalı.

## Environment Variables
Sadece isimleri kullan; değerleri yazma.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

APP_BASE_URL=
BUSINESS_TIMEZONE=

N8N_WEBHOOK_SECRET=
CRON_SECRET=

EVOLUTION_API_URL=
EVOLUTION_API_KEY=
EVOLUTION_INSTANCE_NAME=

OPENAI_API_KEY=

WHATSAPP_MOCK_MODE=
INSTAGRAM_MOCK_MODE=
TELEGRAM_MOCK_MODE=
WEBCHAT_MOCK_MODE=
```

## Test Stratejisi
Özellikle şu mantıklar test edilmeli:
- lead normalize etme
- aynı telefonla gelen lead'i eşleme
- slot conflict kontrolü
- randevu oluşturunca slot kapatma
- randevu iptal edince slot açma
- lead status update
- appointment status update
- 30 / 50 / 75 gün lifecycle tetikleri
- customer rebook olunca sayaç sıfırlama
- revenue aggregation
- analytics date filter

## Claude Code Çalışma Prensibi
Bu projede token kullanımına dikkat et.

Claude Code:
- Gereksiz uzun açıklama yazmasın.
- Önce kısa plan sunsun.
- Sonra küçük ve net adımlarla ilerlesin.
- Her seferinde tek ana görev yapsın.
- Tüm projeyi bir anda refactor etmesin.
- Mevcut dosyaları okumadan değiştirmesin.
- Faz kapsamı dışına çıkmasın.
- Backend istenmediği aşamada backend kurmasın.
- Mock gerekiyorsa açıkça mock olarak işaretlesin.
- Dosya değişikliklerinden sonra kısa özet versin.

## MVP Fazları
- Faz 1: Landing page + dashboard çekirdeği + mock lead/slot/randevu akışı
- Faz 2: Çok kanallı chatbot adapter mimarisi + n8n webhook hazırlığı + randevu otomasyonları
- Faz 3: Geri kazanım motoru + raporlar + revenue tracking + SaaS hazırlığı
