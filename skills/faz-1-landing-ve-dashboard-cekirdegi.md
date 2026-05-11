# Skill: Faz 1 — Landing Page, Dashboard Çekirdeği ve Mock Randevu Akışı

## Amaç
Bu fazın amacı, ReventoAI için satışa uygun bir landing page, temel dashboard iskeleti ve mock data ile çalışan ilk lead → slot → randevu akışını oluşturmaktır.

Bu fazda gerçek kanal entegrasyonları, gerçek WhatsApp API, Instagram API veya Telegram API zorunlu değildir. Öncelik, ürünün işletmelere gösterilebilecek net bir demo haline gelmesidir.

## Faz Sonu Hedefi
Faz sonunda şu cümle doğru olmalı:

“ReventoAI, farklı kanallardan gelen potansiyel müşterileri tek panelde gösteriyor, onların durumunu takip ediyor, müsait slotlardan randevu oluşturuyor ve bu süreci şık bir dashboard içinde gösteriyor.”

## Kapsam

### 1. Landing Page
Conversion odaklı landing page oluştur.

Bölümler:
- Hero
- Problem alanı
- Çözüm alanı
- Özellikler
- Lead → yanıt → randevu → hatırlatma → geri kazanım akışı
- Manuel Sistem vs ReventoAI karşılaştırması
- Çeşitli işletme yorumları
- Veriye dayalı etki / KPI alanı
- CTA

Kurallar:
- İlk etapta backend kurma.
- Flask, email toplama, API veya database bağlantısı kurma.
- Tek dosyalık frontend olabilir.
- Premium dark SaaS görünümü kullan.
- Default Tailwind blue / indigo ana renk olarak kullanılmasın.
- Gereksiz uzun metin yazılmasın.
- Landing page işletmeye “bu ürün randevu ve ciro getirir” hissi vermeli.

### 2. Dashboard İskeleti
Dashboard alanları:
- Genel Bakış
- Potansiyel Müşteriler
- Müsait Slotlar
- Randevular
- Müşteriler
- Raporlar

İlk fazda hepsi tam dolu olmak zorunda değil. Ancak navigasyon ve yapı doğru kurulmalı.

### 3. Mock Data
Demo için mock data oluştur:
- WhatsApp lead
- Instagram DM lead
- Telegram lead
- Web chatbot lead
- Form lead

Her lead için:
- ad / profil
- kaynak platform
- son mesaj
- ilgilendiği hizmet
- lead status
- son aksiyon zamanı

### 4. Potansiyel Müşteriler Alanı
Bu alan MVP'nin merkezidir.

Gösterilecek alanlar:
- Lead adı
- Kaynak platform
- Son mesaj
- Hizmet ilgisi
- Durum rozeti
- İlk iletişim gönderildi mi
- Randevuya bağlandı mı
- İptal edildi mi
- Son aksiyon

Status önerileri:
- new
- contacted
- engaged
- offered_slots
- appointment_created
- appointment_cancelled
- no_response
- lost

UI:
- platform rozetleri / ikonları
- net status renkleri
- hızlı anlaşılır tablo veya kart görünümü
- mümkünse lead detay timeline fikri için zemin

### 5. Müsait Slotlar
İlk fazda mock veya local state ile:
- slot listele
- slot ekle
- slot seçilince booked göster
- iptal edilince tekrar available göster

Slot status:
- available
- booked
- cancelled_reopened
- blocked

### 6. Randevular
Randevu oluşturulunca:
- randevular sekmesinde görünmeli
- ilgili slot dolu görünmeli
- ilgili lead status `appointment_created` olmalı

Randevu iptal edilince:
- appointment status cancelled olmalı
- slot tekrar available olmalı
- lead status appointment_cancelled olmalı

### 7. Genel Bakış
Basit KPI kartları:
- toplam lead
- bugün gelen lead
- randevuya dönüşen lead
- bekleyen lead
- yaklaşan randevu
- tahmini ciro

## Teknik Kurallar
- İlk fazda gerçek backend şart değil.
- Eğer Next.js kurulduysa component yapısı temiz olmalı.
- Eğer tek index.html ile başlanırsa daha sonra Next.js'e taşınabilir şekilde sade yaz.
- Gereksiz package ekleme.
- Token kullanımına dikkat et.
- Önce landing page üret, sonra dashboard çekirdeğine geç.
- Büyük refactor yapma.

## Kabul Kriterleri
- Landing page açılıyor ve ürün net anlatılıyor.
- Potansiyel müşteriler alanında farklı platformlardan mock lead'ler görünüyor.
- Her lead'in son durumu net görünüyor.
- Slotlar listeleniyor.
- Mock randevu oluşturma akışı çalışıyor.
- Randevu oluşunca slot kapanıyor.
- Randevu iptal edilince slot tekrar açılıyor.
- Dashboard genel olarak premium ve anlaşılır görünüyor.

## Faz Dışında Kalacaklar
Bu fazda yapma:
- gerçek WhatsApp entegrasyonu
- gerçek Instagram DM entegrasyonu
- gerçek Telegram bot
- n8n production workflow
- Supabase zorunlu entegrasyonu
- auth sistemi
- multi-tenant auth
- gelişmiş analytics
- gerçek reminder scheduler

## Claude Code Uygulama Notu
Her adımda kısa plan yaz. Landing page ile başla. Landing page bittikten sonra dashboard çekirdeğini oluştur. Gereksiz açıklama yapma. Kullanıcının istemediği backend dosyalarını oluşturma.
