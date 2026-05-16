import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

interface WaitlistBody {
  business_id: string;
  phone: string;
  service_name?: string;
  preferred_date?: string | null;
  link_lead_id?: string | null;
  link_subscriber_id?: string | null;
}

function normalizePhone(p: string): string {
  const cleaned = (p || '').replace(/\D/g, '');
  if (cleaned.startsWith('90')) return cleaned;
  if (cleaned.startsWith('0')) return '9' + cleaned;
  return '90' + cleaned;
}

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
 * POST /api/booking/waitlist
 *
 * Müşteriyi bekleme listesine ekler.
 */
export async function POST(request: NextRequest) {
  let body: WaitlistBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Geçersiz JSON' }, { status: 400 });
  }

  const {
    business_id,
    phone: rawPhone,
    service_name,
    preferred_date,
    link_lead_id,
    link_subscriber_id,
  } = body;

  if (!business_id || !rawPhone) {
    return NextResponse.json(
      { error: 'business_id ve phone gerekli' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const phone = normalizePhone(rawPhone);

  // Lead bul/güncelle
  let lead_id: string | null = null;

  if (link_lead_id) {
    await supabase
      .from('leads')
      .update({ phone })
      .eq('id', link_lead_id)
      .eq('business_id', business_id);
    lead_id = link_lead_id;
  } else {
    const variants = phoneVariants(rawPhone);
    const { data: leads } = await supabase
      .from('leads')
      .select('id')
      .eq('business_id', business_id)
      .in('phone', variants)
      .limit(1);
    if (leads && leads.length > 0) lead_id = leads[0].id;
  }

  // Waitlist insert
  const entry: Record<string, unknown> = {
    business_id,
    service_name: service_name || 'Genel',
    channel: 'web',
    status: 'waiting',
    preferred_date: preferred_date || null,
    subscriber_id: link_subscriber_id || null,
  };
  if (lead_id) entry.lead_id = lead_id;

  const { error: wlErr } = await supabase.from('waitlist').insert(entry);

  if (wlErr) {
    console.error('[booking/waitlist] insert error', wlErr);
    return NextResponse.json(
      { error: 'Bekleme listesine eklenemedi' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
