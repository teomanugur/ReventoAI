---
name: site-kur
description: Landing page ve internet sitesi olusturur, email toplama sistemi kurar. "site yap", "landing page", "web sitesi kur" dediginde kullanilir.
---

# site-kur Skill Talimatlari

Kullanici bir web sitesi, landing page veya tanitim sayfasi istediginde bu adimlari takip et.

## Adim 1: Ne icin oldugunu sor

Kullaniciya su soruyu sor:
- "Bu site ne icin olacak? Urun, hizmet veya projenin adi ve kisa aciklamasi nedir?"
- "Hedef kitlen kim?" (opsiyonel)
- "Tercih ettigin renkler var mi?" (opsiyonel)

Cevabi bekle, sonra devam et.

## Adim 2: Landing Page Olustur

Responsive bir landing page olustur. Icerik:
- **Navigasyon** — Logo + linkler
- **Hero bolumu** — Dikkat cekici baslik, alt metin, CTA butonu
- **Ozellikler** — 3-6 adet ozellik karti (grid)
- **Yorumlar/Referanslar** — 2-3 musteri yorumu
- **Email kayit formu** — Email input + gonder butonu
- **Footer**

Tasarim kurallari:
- Koyu (dark) tema, premium gorunum
- Gradient vurgu renkleri (kullanicinin tercihi veya yesil/turuncu)
- CSS degiskenleri `:root` icinde tanimli olsun ki kolay degistirilebilsin
- Mobil uyumlu (responsive)
- Turkce metinler, kullanicinin urunune ozel
- Tek `index.html` + tek `style.css` dosyasi, vanilla JS

## Adim 3: Email Toplama Formu Ekle

Frontend'deki form, JavaScript ile backend'e POST istegi atar:
```javascript
fetch('http://localhost:5000/api/collect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email })
})
```

Basari ve hata mesajlarini kullaniciya goster.

## Adim 4: Backend Kur

`api/collect.py` dosyasi olustur:
- Flask + flask-cors kullan
- `POST /api/collect` — Email alir, `emails.json` dosyasina kaydeder
- `GET /api/emails` — Kayitli emailleri listeler
- Ayni email tekrar kaydedilmesin (dublike kontrolu)
- Tarih bilgisi kaydet
- Tum degisken isimleri ve yorumlar Turkce

Gerekli dosyalar:
- `requirements.txt` — flask, flask-cors
- `emails.json` — Bos array `[]`
- `.env.example` — PORT=5000

## Adim 5: Deploy Talimatlari Ver

Kullaniciya soyle:

```
Projeyi calistirmak icin:

1. Kutuphaneleri yukle:
   pip install -r requirements.txt

2. Backend'i baslat:
   cd api && python collect.py

3. index.html dosyasini tarayicida ac
   (VS Code "Live Server" eklentisi onerilen)

Yayina almak icin:
- Frontend: Netlify veya Vercel'e yukle (ucretsiz)
- Backend: Railway veya Render'a yukle (ucretsiz tier)
- Veya ikisini Render'da tek projede birlestir
```

## Genel Kurallar
- Her sey Turkce (degisken isimleri, yorumlar, UI metinleri)
- Basit tut, veritabani kullanma, JSON dosyasi yeterli
- Baslangic seviyesine uygun, aciklayici yorumlar ekle
- CLAUDE.md dosyasi olustur, proje yapisini ve calistirma talimatlarini icersin
