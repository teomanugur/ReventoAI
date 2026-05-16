import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

interface CancelBody {
  appointment_id: string;
  business_id: string;
}

/**
 * POST /api/booking/cancel
 *
 * Randevuyu iptal eder ve slot'u tekrar açar.
 */
export async function POST(request: NextRequest) {
  let body: CancelBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Geçersiz JSON' }, { status: 400 });
  }

  const { appointment_id, business_id } = body;

  if (!appointment_id || !business_id) {
    return NextResponse.json(
      { error: 'appointment_id ve business_id gerekli' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  // Randevuyu doğrula (sadece bu business'a ait randevuyu iptal edebiliriz)
  const { data: appt } = await supabase
    .from('appointments')
    .select('id, business_id, slot_id, service')
    .eq('id', appointment_id)
    .eq('business_id', business_id)
    .single();

  if (!appt) {
    return NextResponse.json({ error: 'Randevu bulunamadı' }, { status: 404 });
  }

  // Slot tarihini al (waitlist notifier için)
  let slotDate: string | null = null;
  if (appt.slot_id) {
    const { data: slot } = await supabase
      .from('availability_slots')
      .select('date')
      .eq('id', appt.slot_id)
      .single();
    slotDate = slot?.date || null;
  }

  // Randevuyu iptal et
  await supabase
    .from('appointments')
    .update({ status: 'cancelled_by_customer' })
    .eq('id', appointment_id);

  // Slot'ları tekrar aç
  await supabase
    .from('availability_slots')
    .update({ status: 'available', appointment_id: null })
    .eq('appointment_id', appointment_id);

  return NextResponse.json({
    success: true,
    slot_id: appt.slot_id,
    service: appt.service,
    slot_date: slotDate,
  });
}
