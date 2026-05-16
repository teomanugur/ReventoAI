import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * GET /api/booking/init?slug=demo&lead_id=UUID(optional)
 *   veya: ?business_id=UUID (eski format, geri uyumluluk)
 *
 * Booking sayfasının açılışta ihtiyacı olan veriyi tek seferde döner:
 * - business: { id, name, slug }
 * - services
 * - slots (bugünden itibaren)
 * - lead (varsa)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');
  const businessIdParam = searchParams.get('business_id');
  const leadId = searchParams.get('lead_id');

  if (!slug && !businessIdParam) {
    return NextResponse.json(
      { error: 'slug veya business_id parametresi gerekli' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  // İşletmeyi slug veya id ile bul
  const query = supabase.from('businesses').select('id, name, slug');
  const { data: business } = slug
    ? await query.eq('slug', slug).single()
    : await query.eq('id', businessIdParam!).single();

  if (!business) {
    return NextResponse.json({ error: 'İşletme bulunamadı' }, { status: 404 });
  }

  const businessId = business.id;

  // Bugünden itibaren slot'lar
  const today = new Date().toISOString().split('T')[0];
  const slotsRes = await supabase
    .from('availability_slots')
    .select('id, business_id, date, start_time, end_time, status, appointment_id')
    .eq('business_id', businessId)
    .gte('date', today)
    .order('date')
    .order('start_time');

  // Hizmetler
  const servicesRes = await supabase
    .from('services')
    .select('id, business_id, name, icon, duration_minutes, price')
    .eq('business_id', businessId)
    .order('created_at');

  // Lead bilgisi (varsa) — sadece bu business'ın lead'i ise döner
  let lead = null;
  if (leadId) {
    const { data: leadData } = await supabase
      .from('leads')
      .select('id, name, phone, service_interest, business_id')
      .eq('id', leadId)
      .eq('business_id', businessId)
      .single();
    lead = leadData;
  }

  return NextResponse.json({
    business: { id: business.id, name: business.name, slug: business.slug },
    services: servicesRes.data || [],
    slots: slotsRes.data || [],
    lead,
  });
}
