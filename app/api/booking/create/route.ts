import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

interface CreateBody {
  business_id: string;
  slot_id: string;
  service_name: string;
  duration_minutes: number;
  name: string;
  phone: string;
  link_lead_id?: string | null;
  link_subscriber_id?: string | null;
}

function normalizePhone(p: string): string {
  const cleaned = (p || '').replace(/\D/g, '');
  if (cleaned.startsWith('90')) return cleaned;
  if (cleaned.startsWith('0')) return '9' + cleaned;
  return '90' + cleaned;
}

/**
 * POST /api/booking/create
 *
 * Tam randevu oluşturma transaction'ı:
 * 1. Lead upsert (yeni veya mevcut)
 * 2. Appointment insert
 * 3. Slot range block (hizmet süresince)
 * 4. Agent session update (varsa)
 * 5. Customer upsert / rebook tracking
 */
export async function POST(request: NextRequest) {
  let body: CreateBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Geçersiz JSON' }, { status: 400 });
  }

  const {
    business_id,
    slot_id,
    service_name,
    duration_minutes,
    name,
    phone: rawPhone,
    link_lead_id,
    link_subscriber_id,
  } = body;

  // Basit validasyon
  if (!business_id || !slot_id || !service_name || !name || !rawPhone) {
    return NextResponse.json(
      { error: 'Eksik alan: business_id, slot_id, service_name, name, phone gerekli' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const phone = normalizePhone(rawPhone);

  // İşletme var mı?
  const { data: biz } = await supabase
    .from('businesses')
    .select('id')
    .eq('id', business_id)
    .single();
  if (!biz) {
    return NextResponse.json({ error: 'İşletme bulunamadı' }, { status: 404 });
  }

  // Slot gerçekten mevcut + available mı?
  const { data: slot } = await supabase
    .from('availability_slots')
    .select('id, business_id, date, start_time, status')
    .eq('id', slot_id)
    .eq('business_id', business_id)
    .single();

  if (!slot) {
    return NextResponse.json({ error: 'Slot bulunamadı' }, { status: 404 });
  }
  if (slot.status !== 'available') {
    return NextResponse.json(
      { error: 'Bu slot artık müsait değil' },
      { status: 409 }
    );
  }

  // 1) Lead upsert
  let lead_id: string;

  if (link_lead_id) {
    // DM link'inden geldi → mevcut lead'i güncelle
    await supabase
      .from('leads')
      .update({
        name,
        phone,
        service_interest: service_name,
        lead_status: 'appointment_created',
      })
      .eq('id', link_lead_id)
      .eq('business_id', business_id);
    lead_id = link_lead_id;
  } else {
    // Telefon eşleşmesiyle ara
    const { data: existing } = await supabase
      .from('leads')
      .select('id')
      .eq('phone', phone)
      .eq('business_id', business_id)
      .limit(1);

    if (existing && existing.length > 0) {
      await supabase
        .from('leads')
        .update({
          name,
          service_interest: service_name,
          lead_status: 'appointment_created',
        })
        .eq('id', existing[0].id);
      lead_id = existing[0].id;
    } else {
      const { data: newLead, error: leadErr } = await supabase
        .from('leads')
        .insert({
          business_id,
          name,
          phone,
          channel: 'booking_page',
          service_interest: service_name,
          lead_status: 'appointment_created',
          last_message: `Randevu talebi: ${service_name}`,
        })
        .select('id')
        .single();

      if (leadErr || !newLead) {
        console.error('[booking/create] lead insert error', leadErr);
        return NextResponse.json(
          { error: 'Lead oluşturulamadı' },
          { status: 500 }
        );
      }
      lead_id = newLead.id;
    }
  }

  // 2) Appointment insert
  const { data: appt, error: apptErr } = await supabase
    .from('appointments')
    .insert({
      business_id,
      lead_id,
      slot_id,
      service: service_name,
      status: 'scheduled',
    })
    .select()
    .single();

  if (apptErr || !appt) {
    console.error('[booking/create] appointment insert error', apptErr);
    return NextResponse.json(
      { error: 'Randevu oluşturulamadı' },
      { status: 500 }
    );
  }

  // 3) Hizmet süresi boyunca slot range'ini blokla
  const dur = Math.max(15, Number(duration_minutes) || 60);
  const svcStart = new Date('2000-01-01T' + slot.start_time);
  const svcEnd = new Date(svcStart.getTime() + dur * 60000);
  const endTimeStr = svcEnd.toTimeString().substring(0, 8);

  await supabase
    .from('availability_slots')
    .update({ status: 'booked', appointment_id: appt.id })
    .eq('business_id', business_id)
    .eq('date', slot.date)
    .eq('status', 'available')
    .gte('start_time', slot.start_time)
    .lt('start_time', endTimeStr);

  // 4) Agent session güncelle (DM linkinden geldiyse)
  if (link_subscriber_id) {
    await supabase
      .from('agent_sessions')
      .update({
        appointment_id: appt.id,
        updated_at: new Date().toISOString(),
      })
      .eq('subscriber_id', link_subscriber_id);
  }

  // 5) Customer upsert
  try {
    // Önce lead_id ile bak
    const { data: existCust } = await supabase
      .from('customers')
      .select('id, appointment_count')
      .eq('lead_id', lead_id)
      .limit(1);

    if (existCust && existCust.length > 0) {
      // Rebook tracking
      const newCount = (existCust[0].appointment_count || 1) + 1;
      await supabase
        .from('customers')
        .update({
          phone,
          last_appointment_date: slot.date,
          last_service_name: service_name,
          rebooked: newCount > 1,
          rebooked_at: newCount > 1 ? new Date().toISOString() : undefined,
          appointment_count: newCount,
        })
        .eq('id', existCust[0].id);
    } else {
      // Telefonla mevcut müşteri var mı?
      const { data: byPhone } = await supabase
        .from('customers')
        .select('id, appointment_count')
        .eq('phone', phone)
        .eq('business_id', business_id)
        .limit(1);

      if (byPhone && byPhone.length > 0) {
        const newCount = (byPhone[0].appointment_count || 1) + 1;
        await supabase
          .from('customers')
          .update({
            last_appointment_date: slot.date,
            last_service_name: service_name,
            rebooked: true,
            rebooked_at: new Date().toISOString(),
            appointment_count: newCount,
          })
          .eq('id', byPhone[0].id);
      } else {
        // Yeni müşteri
        await supabase.from('customers').insert({
          business_id,
          lead_id,
          name,
          phone,
          last_appointment_date: slot.date,
          last_service_name: service_name,
          lifecycle_status: 'active',
          appointment_count: 1,
        });
      }
    }
  } catch (e) {
    console.error('[booking/create] customer upsert error (non-fatal):', e);
  }

  return NextResponse.json({
    success: true,
    appointment_id: appt.id,
    lead_id,
  });
}
