# 🚀 Production Kurulumu: Auth + RLS + Hibrit Mimari

> **BU DOSYA CLAUDE CODE İÇİNDİR.** Adımları sırayla, atlamadan uygula. Her ana adımdan sonra kullanıcıya "tamamlandı, devam edelim mi?" diye sor ve onay bekle.

---

## 📌 Proje Bağlamı

**Mevcut Durum:**
- Production'a geçecek bir randevu/CRM sistemi
- Frontend: Vanilla HTML + Tailwind CDN + saf JS (dashboard.html ~2700 satır)
- Next.js 14 (App Router) iskeleti var, kullanılmıyor
- Backend: Supabase (PostgreSQL)
- Tüm tablolar şu an RLS kapalı ("UNRESTRICTED")
- Foreign key ilişkileri yok

**Hedef Mimari (HİBRİT):**
- **Next.js tarafında:** Auth flow (login/register/onboarding), gelecekteki yeni özellikler
- **Vanilla HTML tarafı:** Mevcut `dashboard.html` korunur, sadece auth guard eklenir
- **Ortak:** Aynı Supabase projesi, aynı auth session (cookie-based)
- Migration ileride parça parça yapılacak

**Tasarım Kararları (kullanıcı onayladı):**
- Auth yöntemi: **Sadece Email + Şifre**
- Yeni kayıt: **Otomatik business oluştur (trigger ile)**
- Mevcut dashboard.html: **Migrate edilmeyecek, sadece korunacak**
- Test aşaması: **Gerçek veri yok, breaking change yapabiliriz**

**Tablo Listesi:**
```
agent_sessions, appointments, availability_slots, businesses,
customer_lifecycle_events, customers, event_logs, lead_messages,
lifecycle_settings, revenue_records, services, waitlist
```

---

## 🛠️ Genel Çalışma Kuralları (Claude Code için)

1. **Önce keşfet, sonra yaz.** Hiç dokunmadığın dosyaları önce `cat` veya `view` ile oku.
2. **Kolon adları varsayım.** Bu dosyada `business_id` gibi snake_case isimler var. Gerçek schema farklıysa ADIM 0'daki sorguyla doğrula, uyarla.
3. **Hata aldığında dur.** Kullanıcıya hatayı göster, çözüm öner, onay bekle.
4. **Backup gerekmiyorsa belirtmedikçe dosya silme.**
5. **SQL'leri Supabase Dashboard'da SQL Editor'den çalıştırılması için ver.** Kullanıcıya komutları kopyala-yapıştır olarak sun.
6. **Environment variable'ları asla commit'leme.** `.env.local` git ignore edilmeli.

---

## 📋 İLERLEME CHECKLİSTİ

- [ ] **ADIM 0** — Mevcut durum keşfi
- [ ] **ADIM 1** — Supabase Auth aktivasyonu (Dashboard'dan)
- [ ] **ADIM 2** — Veritabanı: profiles tablosu + auto-business trigger
- [ ] **ADIM 3** — Veritabanı: Foreign Key'ler
- [ ] **ADIM 4** — Veritabanı: Performans index'leri
- [ ] **ADIM 5** — Veritabanı: RLS aktivasyonu + politikalar
- [ ] **ADIM 6** — Next.js: Auth client kurulumu
- [ ] **ADIM 7** — Next.js: Middleware (route protection)
- [ ] **ADIM 8** — Next.js: Login sayfası
- [ ] **ADIM 9** — Next.js: Register sayfası
- [ ] **ADIM 10** — Next.js: Onboarding/Dashboard yönlendirme
- [ ] **ADIM 11** — Vanilla HTML: dashboard.html'e auth guard
- [ ] **ADIM 12** — Test senaryoları
- [ ] **ADIM 13** — Production deployment notları

---

# ADIM 0 — Keşif

Hiçbir şeye dokunmadan önce mevcut durumu öğren.

## 0.1 — Dosya yapısını incele

```bash
ls -la
cat package.json
ls -la app/ 2>/dev/null || echo "app/ yok"
ls -la public/ 2>/dev/null || echo "public/ yok"
ls *.html 2>/dev/null
```

## 0.2 — Mevcut Supabase bağlantısını bul

`dashboard.html` veya başka bir HTML dosyasında Supabase URL'ini ve anon key'ini bul:

```bash
grep -r "supabase" --include="*.html" --include="*.js" -l
grep -r "createClient" --include="*.html" --include="*.js" -l
grep -rh "https://.*\.supabase\.co" --include="*.html" --include="*.js" | head -3
```

Bulunan URL ve anon key'i kullanıcıya göster, kaydet (ADIM 6'da kullanılacak).

## 0.3 — Supabase'de schema'yı doğrula

Kullanıcıya Supabase Dashboard → SQL Editor'de bu sorguyu çalıştırmasını söyle:

```sql
-- Tüm tablolar ve kolonlar
SELECT 
  table_name, 
  string_agg(column_name || ':' || data_type, ', ' ORDER BY ordinal_position) AS columns
FROM information_schema.columns
WHERE table_schema = 'public'
GROUP BY table_name
ORDER BY table_name;
```

Çıktıyı **paylaşmasını iste**. Sonraki adımlardaki SQL'leri bu gerçek kolon isimlerine göre uyarla. **Çıktıyı görmeden ADIM 2'ye geçme.**

---

# ADIM 1 — Supabase Auth Aktivasyonu

Bu adım **Supabase Dashboard'da manuel** yapılır. Kullanıcıya şu talimatları sırayla ver:

## 1.1 — Email auth'u aktif et

> Supabase Dashboard → **Authentication** → **Providers** → **Email** sekmesini aç.
>
> - "Enable Email provider" → **AÇIK** olsun
> - "Confirm email" → **şimdilik KAPAT** (test için. Production'da açacağız.)
> - "Secure email change" → **AÇIK**
> - "Save" bas.

## 1.2 — Site URL ayarla

> Authentication → **URL Configuration**
>
> - **Site URL:** `http://localhost:3000` (development için)
> - **Redirect URLs** kısmına şunları ekle:
>   - `http://localhost:3000/**`
>   - Production domain'in (varsa) örn. `https://reventoai.com/**`
> - "Save"

## 1.3 — Email template'leri Türkçeleştir (opsiyonel, sonra yapılabilir)

> Authentication → **Email Templates**
>
> Confirm signup, Reset password, Magic Link template'lerini Türkçeleştirebilirsin. Şimdi atla, production'a yakın yaparız.

**Kullanıcıdan onay al:** "Auth provider'ı aktif ettim" deyince devam et.

---

# ADIM 2 — Veritabanı: profiles Tablosu + Auto-Business Trigger

Bu Supabase'deki en kritik adım. **Yeni bir kullanıcı kayıt olunca otomatik olarak:**
1. `profiles` tablosunda profili oluşur
2. `businesses` tablosunda boş bir işletme oluşur
3. `businesses.owner_id` = yeni user'ın id'si

## 2.1 — businesses tablosuna owner_id ekle

```sql
-- businesses tablosuna auth bağlantısı
ALTER TABLE businesses 
  ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_businesses_owner ON businesses(owner_id);
```

## 2.2 — profiles tablosu oluştur

```sql
-- profiles: auth.users'ın public ayna tablosu
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  business_id UUID REFERENCES businesses(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_business ON profiles(business_id);
```

## 2.3 — Auto-create trigger'ı yaz

```sql
-- Yeni user kayıt olunca otomatik profile + business yarat
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_business_id UUID;
BEGIN
  -- Önce boş bir business yarat
  INSERT INTO public.businesses (owner_id, name, created_at)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data->>'business_name', 'Yeni İşletme'),
    NOW()
  )
  RETURNING id INTO new_business_id;
  
  -- Sonra profile yarat ve business'a bağla
  INSERT INTO public.profiles (id, email, full_name, business_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    new_business_id
  );
  
  RETURN NEW;
END;
$$;

-- Trigger'ı bağla
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

## 2.4 — Doğrulama

```sql
-- Trigger'ın yüklendiğini kontrol et
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';
```

**Test (opsiyonel):** Supabase Dashboard → Authentication → Users → "Add user" → email/password gir → tablolar oluşmuş mu kontrol et. Sonra o test user'ı sil.

---

# ADIM 3 — Foreign Key İlişkileri

Tablolar arası referans bütünlüğü. **ADIM 0.3'teki kolon isimlerine göre gerekirse uyarla.**

```sql
-- businesses bağlantıları
ALTER TABLE services 
  ADD CONSTRAINT fk_services_business 
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE;

ALTER TABLE customers 
  ADD CONSTRAINT fk_customers_business 
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE;

ALTER TABLE availability_slots 
  ADD CONSTRAINT fk_slots_business 
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE;

ALTER TABLE waitlist 
  ADD CONSTRAINT fk_waitlist_business 
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE;

-- appointments
ALTER TABLE appointments 
  ADD CONSTRAINT fk_appointments_customer 
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE;

ALTER TABLE appointments 
  ADD CONSTRAINT fk_appointments_slot 
  FOREIGN KEY (slot_id) REFERENCES availability_slots(id) ON DELETE SET NULL;

ALTER TABLE appointments 
  ADD CONSTRAINT fk_appointments_lead 
  FOREIGN KEY (lead_id) REFERENCES waitlist(id) ON DELETE SET NULL;

-- Diğerleri
ALTER TABLE lead_messages 
  ADD CONSTRAINT fk_lead_messages_lead 
  FOREIGN KEY (lead_id) REFERENCES waitlist(id) ON DELETE CASCADE;

ALTER TABLE customer_lifecycle_events 
  ADD CONSTRAINT fk_lifecycle_customer 
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE;

ALTER TABLE revenue_records 
  ADD CONSTRAINT fk_revenue_appointment 
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE;
```

**Hata yönetimi:**
- `column "X" does not exist` → Kolon adı farklı. ADIM 0.3 çıktısına bak, uyarla.
- `violates foreign key constraint` → Orphan kayıt var. Şu sorgu ile bul ve kullanıcıyla konuş:
  ```sql
  SELECT * FROM appointments WHERE customer_id NOT IN (SELECT id FROM customers);
  ```
- `already exists` → Atla, devam.

---

# ADIM 4 — Performans Index'leri

```sql
CREATE INDEX IF NOT EXISTS idx_services_business ON services(business_id);
CREATE INDEX IF NOT EXISTS idx_customers_business ON customers(business_id);
CREATE INDEX IF NOT EXISTS idx_slots_business ON availability_slots(business_id);
CREATE INDEX IF NOT EXISTS idx_waitlist_business ON waitlist(business_id);
CREATE INDEX IF NOT EXISTS idx_appointments_customer ON appointments(customer_id);
CREATE INDEX IF NOT EXISTS idx_appointments_slot ON appointments(slot_id);
CREATE INDEX IF NOT EXISTS idx_appointments_lead ON appointments(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_messages_lead ON lead_messages(lead_id);
CREATE INDEX IF NOT EXISTS idx_lifecycle_customer ON customer_lifecycle_events(customer_id);
CREATE INDEX IF NOT EXISTS idx_revenue_appointment ON revenue_records(appointment_id);
```

---

# ADIM 5 — RLS Aktivasyonu + Politikalar

**⚠️ DİKKAT:** Bu adımı tek seferde çalıştır. Yarıda kesilirse uygulamada boş veri görünür.

## 5.1 — RLS aç

```sql
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_lifecycle_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE lifecycle_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_sessions ENABLE ROW LEVEL SECURITY;
```

## 5.2 — Helper fonksiyon (performans için)

```sql
-- Kullanıcının kendi business_id'sini hızlıca dönen fonksiyon
CREATE OR REPLACE FUNCTION public.user_business_id()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT business_id FROM public.profiles WHERE id = auth.uid();
$$;
```

## 5.3 — Politikalar

```sql
-- PROFILES: sadece kendi profilini gör/düzenle
CREATE POLICY "own_profile" ON profiles
  FOR ALL USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- BUSINESSES: sadece sahibi olduğun
CREATE POLICY "own_business" ON businesses
  FOR ALL USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- SERVICES
CREATE POLICY "own_services" ON services
  FOR ALL USING (business_id = public.user_business_id())
  WITH CHECK (business_id = public.user_business_id());

-- CUSTOMERS
CREATE POLICY "own_customers" ON customers
  FOR ALL USING (business_id = public.user_business_id())
  WITH CHECK (business_id = public.user_business_id());

-- AVAILABILITY_SLOTS
CREATE POLICY "own_slots" ON availability_slots
  FOR ALL USING (business_id = public.user_business_id())
  WITH CHECK (business_id = public.user_business_id());

-- WAITLIST
CREATE POLICY "own_waitlist" ON waitlist
  FOR ALL USING (business_id = public.user_business_id())
  WITH CHECK (business_id = public.user_business_id());

-- APPOINTMENTS (customer üzerinden)
CREATE POLICY "own_appointments" ON appointments
  FOR ALL USING (
    customer_id IN (SELECT id FROM customers WHERE business_id = public.user_business_id())
  ) WITH CHECK (
    customer_id IN (SELECT id FROM customers WHERE business_id = public.user_business_id())
  );

-- LEAD_MESSAGES
CREATE POLICY "own_lead_messages" ON lead_messages
  FOR ALL USING (
    lead_id IN (SELECT id FROM waitlist WHERE business_id = public.user_business_id())
  ) WITH CHECK (
    lead_id IN (SELECT id FROM waitlist WHERE business_id = public.user_business_id())
  );

-- CUSTOMER_LIFECYCLE_EVENTS
CREATE POLICY "own_lifecycle" ON customer_lifecycle_events
  FOR ALL USING (
    customer_id IN (SELECT id FROM customers WHERE business_id = public.user_business_id())
  ) WITH CHECK (
    customer_id IN (SELECT id FROM customers WHERE business_id = public.user_business_id())
  );

-- REVENUE_RECORDS
CREATE POLICY "own_revenue" ON revenue_records
  FOR ALL USING (
    appointment_id IN (
      SELECT a.id FROM appointments a
      JOIN customers c ON a.customer_id = c.id
      WHERE c.business_id = public.user_business_id()
    )
  ) WITH CHECK (
    appointment_id IN (
      SELECT a.id FROM appointments a
      JOIN customers c ON a.customer_id = c.id
      WHERE c.business_id = public.user_business_id()
    )
  );
```

## 5.4 — event_logs, lifecycle_settings, agent_sessions

Bu tabloların yapısını kullanıcıya sor (`business_id` var mı?). Genel şablon:

```sql
-- Eğer business_id varsa
CREATE POLICY "own_event_logs" ON event_logs
  FOR ALL USING (business_id = public.user_business_id())
  WITH CHECK (business_id = public.user_business_id());

CREATE POLICY "own_lifecycle_settings" ON lifecycle_settings
  FOR ALL USING (business_id = public.user_business_id())
  WITH CHECK (business_id = public.user_business_id());

CREATE POLICY "own_agent_sessions" ON agent_sessions
  FOR ALL USING (business_id = public.user_business_id())
  WITH CHECK (business_id = public.user_business_id());
```

---

# ADIM 6 — Next.js: Auth Client Kurulumu

## 6.1 — Gerekli paketler

```bash
npm install @supabase/supabase-js @supabase/ssr
```

## 6.2 — Environment variables

Proje köküne `.env.local` oluştur (ADIM 0.2'de bulunan değerleri kullan):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx...

# Backend için (Supabase Dashboard → Settings → API → service_role key)
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx...
```

`.gitignore`'a ekle (zaten varsa atla):

```
.env.local
.env*.local
```

## 6.3 — Supabase client'ları oluştur

**`lib/supabase/client.ts`** (Client Components için):

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**`lib/supabase/server.ts`** (Server Components / Route Handlers için):

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component'lerden set edilemez, middleware halleder
          }
        },
      },
    }
  )
}
```

**`lib/supabase/middleware.ts`** (Middleware için):

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // ÖNEMLİ: getUser() çağrısı ile session refresh
  const { data: { user } } = await supabase.auth.getUser()

  // Auth gerektiren route'lar
  const protectedPaths = ['/dashboard', '/onboarding']
  const isProtected = protectedPaths.some(p => request.nextUrl.pathname.startsWith(p))

  if (!user && isProtected) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Giriş yapmış kullanıcı login/register'a gitmesin
  if (user && (request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/register')) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
```

---

# ADIM 7 — Middleware (Route Protection)

**`middleware.ts`** (proje kökü):

```typescript
import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

---

# ADIM 8 — Login Sayfası

**`app/login/page.tsx`**:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Giriş Yap</h1>
        <p className="text-gray-600 mb-8">Hesabına giriş yap ve devam et.</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="ornek@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Hesabın yok mu?{' '}
          <Link href="/register" className="text-blue-600 hover:underline font-medium">
            Kayıt Ol
          </Link>
        </p>
      </div>
    </div>
  )
}
```

---

# ADIM 9 — Register Sayfası

**`app/register/page.tsx`**:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          business_name: businessName,
        },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Trigger otomatik business yarattı, dashboard'a yönlendir
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Hesap Oluştur</h1>
        <p className="text-gray-600 mb-8">İşletmen için ücretsiz hesap oluştur.</p>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">İşletme Adı</label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Örn. Berber Ahmet"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="ornek@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="En az 6 karakter"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Hesap oluşturuluyor...' : 'Hesap Oluştur'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Zaten hesabın var mı?{' '}
          <Link href="/login" className="text-blue-600 hover:underline font-medium">
            Giriş Yap
          </Link>
        </p>
      </div>
    </div>
  )
}
```

---

# ADIM 10 — Dashboard Yönlendirme

`/dashboard` Next.js route'una geldiğinde mevcut `public/dashboard.html`'e yönlendir.

**`app/dashboard/page.tsx`**:

```typescript
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Mevcut dashboard.html'e yönlendir (public klasöründe)
  redirect('/dashboard.html')
}
```

**Not:** `dashboard.html` `public/` klasöründe olmalı ki Next.js servis edebilsin. Eğer kök dizindeyse taşı:

```bash
mkdir -p public
mv dashboard.html public/dashboard.html
# Diğer HTML dosyaları için de aynısı
mv *.html public/ 2>/dev/null
```

**Logout butonu** için bir helper component:

**`components/LogoutButton.tsx`**:

```typescript
'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export function LogoutButton() {
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <button onClick={handleLogout} className="text-red-600 hover:underline">
      Çıkış Yap
    </button>
  )
}
```

---

# ADIM 11 — Vanilla HTML: Auth Guard

`public/dashboard.html`'in **en üstüne** (head içine veya body'nin ilk satırlarına) bu script'i ekle. Bu, kullanıcı giriş yapmamışsa `/login`'e atar.

**`public/dashboard.html`** içine ekle (mevcut Supabase script'inden ÖNCE):

```html
<!-- Supabase SDK (zaten varsa atla) -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

<!-- AUTH GUARD -->
<script>
  (async function authGuard() {
    const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co'; // ADIM 0.2'deki URL
    const SUPABASE_ANON_KEY = 'eyJxxxxx...'; // ADIM 0.2'deki anon key

    const supabaseAuth = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const { data: { session } } = await supabaseAuth.auth.getSession();

    if (!session) {
      window.location.href = '/login';
      return;
    }

    // Session'ı global yap ki sayfanın geri kalanı kullansın
    window.__supabase = supabaseAuth;
    window.__user = session.user;

    // Profile + business bilgisini çek
    const { data: profile } = await supabaseAuth
      .from('profiles')
      .select('*, businesses(*)')
      .eq('id', session.user.id)
      .single();

    window.__profile = profile;
    window.__businessId = profile?.business_id;

    console.log('Auth OK', { user: session.user.email, business: profile?.businesses?.name });
  })();
</script>
```

**Logout butonu** için dashboard'a şu HTML ekle (uygun bir yere, örneğin header'a):

```html
<button onclick="logout()" class="text-red-600">Çıkış Yap</button>

<script>
  async function logout() {
    await window.__supabase.auth.signOut();
    window.location.href = '/login';
  }
</script>
```

**ÖNEMLİ — Dashboard'daki mevcut Supabase çağrılarını güncelle:**

Eğer dashboard.html içinde:
```js
const { data } = await supabase.from('appointments').select('*');
```
gibi çağrılar varsa, **olduğu gibi kalabilir** — çünkü RLS otomatik filtreler. Sadece `business_id`'ye göre manuel filtre yapan varsa `window.__businessId` kullan:

```js
// Eski:
.eq('business_id', 'hardcoded-id')

// Yeni:
.eq('business_id', window.__businessId)
```

Hatta RLS sayesinde `business_id` filtresine bile gerek yok — Supabase otomatik filtreliyor. Yine de explicit yazmak iyi pratik.

---

# ADIM 12 — Test Senaryoları

Şu adımları sırayla yap, hepsi geçmeli:

## 12.1 — Boş veritabanı testi (anon)

```bash
# Terminal'de
curl "https://YOUR_PROJECT.supabase.co/rest/v1/businesses?select=*" \
  -H "apikey: ANON_KEY"
# Beklenen: [] (boş array, RLS engelliyor)
```

## 12.2 — Kayıt akışı

1. `npm run dev` çalıştır
2. `http://localhost:3000/register` aç
3. Email/şifre/işletme adı gir, kayıt ol
4. Otomatik `/dashboard`'a yönlenmeli
5. `/dashboard` `dashboard.html`'e redirect etmeli

## 12.3 — Veritabanı kontrolü

Supabase Dashboard → Table Editor:
- `auth.users` → yeni user var mı?
- `public.profiles` → trigger ile yaratılmış profil var mı?
- `public.businesses` → trigger ile yaratılmış business var mı, `owner_id` doğru mu?

## 12.4 — Giriş akışı

1. Logout yap (`/login`'e atılacaksın)
2. `/login`'de yanlış şifre dene → hata göster
3. Doğru şifre → dashboard'a girilmeli

## 12.5 — RLS izolasyon testi

1. İkinci bir user kayıt et (incognito tab)
2. Birinci user'la `appointments` tablosuna 1 kayıt ekle (dashboard üzerinden veya SQL'den)
3. İkinci user ile giriş yap → o kaydı görmemeli

## 12.6 — Route protection testi

1. Logout
2. `http://localhost:3000/dashboard` direkt aç → `/login`'e atılmalı
3. `http://localhost:3000/dashboard.html` direkt aç → JS guard tarafından `/login`'e atılmalı

---

# ADIM 13 — Production Deployment

## 13.1 — Production env vars

Vercel/Netlify/her neredeyse deploy ediyorsan:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx  # SADECE backend için, frontend'de expose etme
```

## 13.2 — Supabase ayarları

- **Authentication → URL Configuration → Site URL** → production domain'in (örn. `https://reventoai.com`)
- **Redirect URLs** → `https://reventoai.com/**` ekle
- **Authentication → Providers → Email → Confirm email** → **AÇ** (production'da email doğrulama şart)
- **Authentication → Email Templates** → Türkçeleştir (özellikle "Confirm signup" template'i)

## 13.3 — Email SMTP (önemli!)

Supabase'in default SMTP'si saatte 4 mail gönderebiliyor. Production için:
- Authentication → SMTP Settings
- Resend, SendGrid veya AWS SES bağla
- "Sender email" alanını kendi domain'inle ayarla

## 13.4 — Service Role Key güvenliği

- `SUPABASE_SERVICE_ROLE_KEY` **asla frontend bundle'a girmesin**
- Sadece Next.js Route Handlers'da, Server Components'ta veya kendi backend'inde kullan
- Evolution API webhook'ları için ayrı bir Edge Function veya backend endpoint kullan

## 13.5 — Rate limiting

Production'da auth endpoint'lerine brute-force koruması için Supabase Dashboard → Settings → API → "Rate Limits" kontrol et.

---

## 🆘 Yaygın Hatalar ve Çözümler

### "Trigger çalışmadı, profile/business oluşmadı"
- `auth.users`'a kayıt geldi ama trigger fail oldu olabilir
- Supabase Dashboard → Database → Functions → `handle_new_user` → logs kontrol et
- Genelde sebep: `businesses` tablosunda zorunlu (NOT NULL) bir kolon var ve trigger onu doldurmuyor
- Çözüm: `handle_new_user` fonksiyonunu o kolon için default değerle güncelle

### "User giriş yapıyor ama dashboard boş"
- RLS politikaları yanlış olabilir, `user_business_id()` NULL dönüyor olabilir
- Test: SQL Editor'de
  ```sql
  SELECT public.user_business_id(); -- auth context yokken NULL döner
  ```
- Browser console'da:
  ```js
  await window.__supabase.from('profiles').select('*');
  // Eğer boş dönüyorsa profile RLS sorunu var
  ```

### "Middleware infinite redirect"
- `/login` veya `/register` protected listede olmamalı
- `middleware.ts`'deki matcher pattern'ini kontrol et

### "Cookies çalışmıyor"
- HTTPS'siz domain'de SameSite=None çalışmaz
- Local'de `localhost` kullan (`127.0.0.1` değil)

---

## 📚 Sonraki Adımlar (Bu Görev Sonrası)

Bu dosya tamamlandıktan sonra düşünülecekler:

1. **Şifre sıfırlama akışı** — `/forgot-password` sayfası
2. **Email doğrulama akışı** — Production'da zorunlu
3. **Onboarding ekranı** — Business adı, çalışma saatleri, ilk hizmet gibi başlangıç bilgileri
4. **Çok kullanıcılı işletme** — Eğer "bir işletmede birden fazla çalışan" lazım olursa `business_members` ara tablosu
5. **dashboard.html migration** — Yavaş yavaş Next.js component'lerine taşıma (her hafta bir bölüm)
6. **Evolution API entegrasyonu** — WhatsApp webhook'larını Route Handler olarak kur, service_role ile yaz

---

## ✅ Bitiş Kriteri

Bu dosya başarıyla tamamlandıysa:

- ✅ Kullanıcılar email/şifre ile kayıt olabilir
- ✅ Yeni kayıt otomatik business yaratıyor
- ✅ Kullanıcılar giriş yapıp dashboard'a erişebiliyor
- ✅ Giriş yapmamış kullanıcı dashboard'a giremiyor
- ✅ RLS sayesinde her user sadece kendi verisini görüyor
- ✅ Foreign key ilişkileri kurulmuş, veri bütünlüğü var
- ✅ Mevcut dashboard.html bozulmadan çalışıyor

**Sorulardan birinde takılırsan kullanıcıya sor. Tahmin yapma.**
