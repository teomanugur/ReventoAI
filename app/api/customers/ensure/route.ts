import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

interface EnsureBody {
  business_id: string;
  name: string;
  phone?: string | null;
  last_appointment_date?: string | null;
}

function normalizePhone(p: string | null | undefined): string {
  const cleaned = (p || '').replace(/\D/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('90')) return cleaned;
  if (cleaned.startsWith('0')) return '9' + cleaned;
  return '90' + cleaned;
}

/**
 * POST /api/customers/ensure
 *
 * Randevusu tamamlanan bir kişiyi `customers` tablosuna ekler (yoksa).
 * Dashboard reconcile bu ucu çağırır — service_role kullanır, RLS'i güvenle aşar.
 * Telefon eşleşmesiyle mükerrer kayıt engellenir: müşteri zaten varsa yeni kayıt
 * oluşturulmaz, mevcut kayıt döndürülür.
 */
export async function POST(request: NextRequest) {
  let body: EnsureBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Geçersiz JSON' }, { status: 400 });
  }

  const { business_id, name } = body;
  const phone = normalizePhone(body.phone);

  if (!business_id || !name) {
    return NextResponse.json(
      { success: false, error: 'business_id ve name gerekli' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  // İşletme gerçekten var mı?
  const { data: biz } = await supabase
    .from('businesses')
    .select('id')
    .eq('id', business_id)
    .single();
  if (!biz) {
    return NextResponse.json({ success: false, error: 'İşletme bulunamadı' }, { status: 404 });
  }

  // Mükerrer önleme — telefonla mevcut müşteri var mı?
  if (phone) {
    const { data: existing } = await supabase
      .from('customers')
      .select('*')
      .eq('phone', phone)
      .eq('business_id', business_id)
      .limit(1);
    if (existing && existing.length > 0) {
      return NextResponse.json({ success: true, existed: true, customer: existing[0] });
    }
  }

  // Yeni müşteri oluştur
  const { data: created, error } = await supabase
    .from('customers')
    .insert({
      business_id,
      name,
      phone: phone || null,
      last_appointment_date: body.last_appointment_date || null,
      appointment_count: 1,
      rebooked: false,
    })
    .select()
    .single();

  if (error || !created) {
    console.error('[customers/ensure] insert error', error);
    return NextResponse.json(
      { success: false, error: 'Müşteri oluşturulamadı' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, created: true, customer: created });
}
