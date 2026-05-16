import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

function phoneVariants(p: string): string[] {
  const cleaned = (p || '').replace(/\D/g, '');
  const variants = new Set<string>();
  variants.add(cleaned);
  if (cleaned.startsWith('90')) variants.add('0' + cleaned.substring(2));
  if (cleaned.startsWith('0')) variants.add('9' + cleaned);
  if (!cleaned.startsWith('90') && !cleaned.startsWith('0')) {
    variants.add('90' + cleaned);
  }
  return Array.from(variants);
}

/**
 * GET /api/booking/my-appointments?business_id=X&phone=Y
 *
 * Müşterinin telefonuyla randevularını bulur.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const businessId = searchParams.get('business_id');
  const phone = searchParams.get('phone');

  if (!businessId || !phone) {
    return NextResponse.json(
      { error: 'business_id ve phone gerekli' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const variants = phoneVariants(phone);

  const { data: leads } = await supabase
    .from('leads')
    .select('id, name, phone')
    .eq('business_id', businessId)
    .in('phone', variants);

  if (!leads || leads.length === 0) {
    return NextResponse.json({ appointments: [], lead_name: null });
  }

  const leadIds = leads.map((l) => l.id);
  const { data: appts } = await supabase
    .from('appointments')
    .select('id, service, status, slot_id, created_at')
    .in('lead_id', leadIds)
    .order('created_at', { ascending: false });

  if (!appts || appts.length === 0) {
    return NextResponse.json({ appointments: [], lead_name: leads[0].name });
  }

  // Slot bilgilerini ekle
  const slotIds = [...new Set(appts.map((a) => a.slot_id).filter(Boolean))];
  const { data: slots } = await supabase
    .from('availability_slots')
    .select('id, date, start_time')
    .in('id', slotIds);

  const slotMap: Record<string, { id: string; date: string; start_time: string }> = {};
  (slots || []).forEach((s) => {
    slotMap[s.id] = s;
  });

  const enriched = appts.map((a) => ({
    ...a,
    slot: a.slot_id && slotMap[a.slot_id] ? slotMap[a.slot_id] : null,
  }));

  return NextResponse.json({
    appointments: enriched,
    lead_name: leads[0].name,
  });
}
