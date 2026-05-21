# Production Deployment TODO

Bu dosya production'a geçişten önce yapılması gereken **kalıcı değişiklikleri** listeler.

## 🔴 Kritik — Production deploy sonrası hemen yapılacak

### 1. n8n WF6 — Bot link URL'i güncelle

**Şu an:** `https://lively-dodol-977ae3.netlify.app/b/demo?lid=...&sub=...`

**Production'da olması gereken:** `https://YENI_DOMAIN/b/{slug}?lid=...&sub=...`

**Etkilenen yer:**
- Workflow ID: `oe2nHcoMPQKZGL6L` (ReventoAI - AI Agent (WF6))
- Node: `Build Slots Response` (wf6-slots-resp-001)

**Nasıl düzeltilir:**
- Tek seferlik: `.tmp/update-n8n-bot-urls.mjs` script'ini production URL'le güncelleyip çalıştır
- Veya manuel: n8n UI'dan WF6 → Build Slots Response → URL kısmını değiştir

**İlerideki tasarım gerekliliği:** Slug dinamik olmalı (her işletmenin kendi slug'ı kullanılmalı).
Şu an WF6'da slug hardcoded "demo". Multi-tenant için:
- WF6 webhook payload'ında `business_slug` parametresi al
- Veya `business_id`'den slug'ı DB'den çek

### 2. Supabase URL Configuration

- **Site URL** → production domain (örn. `https://app.reventoai.com`)
- **Redirect URLs** → `https://app.reventoai.com/**`
- **Confirm email** → AÇ (production'da email doğrulama şart)

### 3. SMTP entegrasyonu

- Supabase default SMTP saatte 4 mail gönderebilir (production için yetersiz)
- Resend / SendGrid / AWS SES bağla
- "Sender email" alanını kendi domain'inle ayarla

### 4. Vercel/Production env vars

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...   # SADECE backend, frontend bundle'a girmesin
```

### 5. Netlify deploy'unu kapat (veya güncelle)

Mevcut Netlify deploy (`lively-dodol-977ae3.netlify.app`) eski booking.html'i barındırıyor.
RLS sonrası bozuk durumda. İki seçenek:
- **Kapat:** Netlify projesini sil/deaktive et
- **Güncelle:** Yeni Next.js stack'ini Netlify'a deploy et (ama Vercel daha uygun, sebep: Next.js API routes)

---

## 🟡 Önemli — Production sonrası ilk hafta

### 6. Şifre sıfırlama akışı
- `/forgot-password` sayfası
- Email template'leri Türkçeleştir

### 7. Onboarding ekranı
- Yeni kayıt olunca business ayarları (isim, telefon, çalışma saatleri, hizmetler)

### 8. Multi-tenant booking URL — Dinamik slug

Şu an WF6 hardcoded "demo" slug kullanıyor. Yeni işletmeler için:
- Bot mesaj aldığında, business_id'den slug'ı çek
- Linki o slug ile oluştur
- Veya: business_id'yi URL'e koy (geri uyumluluk için)

### 9. Rate limiting

- Supabase Dashboard → Settings → API → "Rate Limits" kontrol et
- Booking sayfası için API rate limit ekle (n abuse yapamasın)

---

## 🟢 İleriki iyileştirmeler

- WhatsApp Business API yerine Evolution API/ManyChat resmi geçiş
- Çok kullanıcılı işletme (`business_members` ara tablosu)
- dashboard.html'i Next.js component'lerine migrate et (parça parça)
- Slug değiştirme imkanı (settings sayfası)
- Premium subdomain'ler (`berber-ahmet.reventoai.com`)

### Lead kanalını mesajla güncelleme (WF1)

**İstenirse yapılacak:** Şu an bir lead'in `channel` değeri ilk geldiği kanaldır,
sonradan değişmez. WF1 "Update lead" düğümü mevcut lead'i güncellerken `channel`
alanına dokunmuyor.

**Sonuç:** Booking formundan gelmiş (`channel='booking_page'`) bir kişi sonradan
WhatsApp/Instagram'dan yazsa bile kanalı `booking_page` kalır → dashboard onu
Potansiyel Müşteriler'de gizlemeye devam eder.

**Şu an bu KASITLI** — kullanıcı "formdan direkt randevu alanlar Potansiyel
Müşteriler'de görünmesin" istiyor (2026-05-21). Bu yüzden düzeltme ertelendi.

**İleride "form müşterisi sonra WhatsApp'tan yazınca da görünsün" istenirse:**
WF1 (`SlVsXEEayiJefMte`) → "Update lead" düğümüne `channel` alanı eklenir:
`fieldId: channel, fieldValue: ={{$json.source_platform}}`. WF6 `source_platform`'u
her zaman dolu gönderiyor, boş kalma riski yok.
