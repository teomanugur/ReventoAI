// ─── Status Enums ────────────────────────────────────────────────────────────

export type SourcePlatform =
  | 'whatsapp'
  | 'instagram_dm'
  | 'telegram'
  | 'web_chatbot'
  | 'form'
  | 'manual';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'engaged'
  | 'offered_slots'
  | 'appointment_created'
  | 'appointment_cancelled'
  | 'no_response'
  | 'lost';

export type AppointmentStatus =
  | 'scheduled'
  | 'confirmed'
  | 'cancelled_by_customer'
  | 'cancelled_by_business'
  | 'completed'
  | 'no_show';

export type SlotStatus =
  | 'available'
  | 'reserved'
  | 'booked'
  | 'cancelled_reopened'
  | 'blocked';

export type LifecycleStatus =
  | 'active'
  | 'waiting_return'
  | 'reminder_sent_30'
  | 'reactivation_sent_50'
  | 'campaign_sent_75'
  | 'rebooked'
  | 'lost';

export type MessageDirection = 'incoming' | 'outgoing';

export type PaymentStatus = 'pending' | 'paid' | 'refunded';

// ─── Entities ────────────────────────────────────────────────────────────────

export interface Business {
  id: string;
  name: string;
  sector?: string;
  timezone: string;
  whatsapp_number?: string;
  instagram_handle?: string;
  created_at: string;
}

export interface Lead {
  id: string;
  business_id: string;
  full_name: string;
  phone?: string;
  instagram_username?: string;
  telegram_username?: string;
  source_platform: SourcePlatform;
  service_interest?: string;
  lead_status: LeadStatus;
  last_message_at?: string;
  first_contact_sent_at?: string;
  created_at: string;
  updated_at: string;
}

export interface LeadMessage {
  id: string;
  business_id: string;
  lead_id: string;
  channel: SourcePlatform;
  direction: MessageDirection;
  message_text: string;
  raw_payload?: Record<string, unknown>;
  created_at: string;
}

export interface AvailabilitySlot {
  id: string;
  business_id: string;
  starts_at: string;
  ends_at: string;
  status: SlotStatus;
  appointment_id?: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  business_id: string;
  lead_id: string;
  customer_id?: string;
  slot_id?: string;
  service_name: string;
  starts_at: string;
  ends_at: string;
  appointment_status: AppointmentStatus;
  cancellation_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  business_id: string;
  lead_id?: string;
  full_name: string;
  phone?: string;
  last_appointment_at?: string;
  last_service_name?: string;
  lifecycle_status: LifecycleStatus;
  created_at: string;
  updated_at: string;
}

export interface CustomerLifecycleEvent {
  id: string;
  business_id: string;
  customer_id: string;
  event_type: string;
  trigger_day: 30 | 50 | 75;
  status: 'pending' | 'sent' | 'failed';
  sent_at?: string;
  appointment_created_after_event: boolean;
  created_at: string;
}

export interface RevenueRecord {
  id: string;
  business_id: string;
  customer_id: string;
  appointment_id: string;
  amount: number;
  currency: string;
  service_name: string;
  payment_status: PaymentStatus;
  paid_at?: string;
  created_at: string;
}

export interface EventLog {
  id: string;
  business_id: string;
  entity_type: string;
  entity_id: string;
  event_type: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}
