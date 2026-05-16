## Table `agent_sessions`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `subscriber_id` | `text` | Primary |
| `business_id` | `text` |  Nullable |
| `lead_id` | `text` |  Nullable |
| `slots` | `jsonb` |  Nullable |
| `appointment_id` | `text` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |

## Table `appointments`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `lead_id` | `uuid` |  Nullable |
| `slot_id` | `uuid` |  Nullable |
| `customer_id` | `uuid` |  Nullable |
| `service` | `text` |  Nullable |
| `status` | `text` |  Nullable |
| `created_at` | `timestamp` |  Nullable |

## Table `availability_slots`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `business_id` | `uuid` |  Nullable |
| `date` | `date` |  Nullable |
| `start_time` | `time` |  Nullable |
| `end_time` | `time` |  Nullable |
| `status` | `text` |  Nullable |
| `appointment_id` | `uuid` |  Nullable |
| `created_at` | `timestamp` |  Nullable |

## Table `businesses`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `name` | `text` |  Nullable |
| `created_at` | `timestamp` |  Nullable |

## Table `customer_lifecycle_events`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `customer_id` | `uuid` |  Nullable |
| `event_type` | `text` |  Nullable |
| `sent_at` | `timestamp` |  Nullable |

## Table `customers`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `name` | `text` |  Nullable |
| `phone` | `text` |  Nullable |
| `last_appointment_date` | `date` |  Nullable |
| `created_at` | `timestamp` |  Nullable |
| `appointment_count` | `int4` |  Nullable |
| `rebooked` | `bool` |  Nullable |
| `rebooked_at` | `timestamptz` |  Nullable |

## Table `event_logs`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `entity_type` | `text` |  Nullable |
| `entity_id` | `uuid` |  Nullable |
| `event_type` | `text` |  Nullable |
| `metadata` | `jsonb` |  Nullable |
| `created_at` | `timestamp` |  Nullable |

## Table `lead_messages`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `lead_id` | `uuid` |  Nullable |
| `message` | `text` |  Nullable |
| `direction` | `text` |  Nullable |
| `created_at` | `timestamp` |  Nullable |

## Table `leads`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `business_id` | `uuid` |  Nullable |
| `name` | `text` |  Nullable |
| `phone` | `text` |  Nullable |
| `channel` | `text` |  Nullable |
| `service_interest` | `text` |  Nullable |
| `lead_status` | `text` |  Nullable |
| `last_message` | `text` |  Nullable |
| `created_at` | `timestamp` |  Nullable |
| `updated_at` | `timestamp` |  Nullable |

## Table `lifecycle_settings`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `business_id` | `uuid` |  Nullable Unique |
| `reminder_day` | `int4` |  Nullable |
| `winback_day` | `int4` |  Nullable |
| `campaign_day` | `int4` |  Nullable |
| `updated_at` | `timestamptz` |  Nullable |
| `business_name` | `text` |  Nullable |
| `instagram_handle` | `text` |  Nullable |
| `location` | `text` |  Nullable |
| `whatsapp_number` | `text` |  Nullable |
| `work_schedule` | `jsonb` |  Nullable |

## Table `revenue_records`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `appointment_id` | `uuid` |  Nullable |
| `amount` | `numeric` |  Nullable |
| `created_at` | `timestamp` |  Nullable |

## Table `services`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `business_id` | `uuid` |  |
| `name` | `text` |  |
| `icon` | `text` |  Nullable |
| `duration_minutes` | `int4` |  |
| `created_at` | `timestamptz` |  Nullable |
| `price` | `int4` |  Nullable |

## Table `waitlist`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `lead_id` | `uuid` |  Nullable |
| `subscriber_id` | `text` |  Nullable |
| `channel` | `text` |  Nullable |
| `service_name` | `text` |  |
| `status` | `text` |  Nullable |
| `notified_at` | `timestamptz` |  Nullable |
| `expires_at` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  Nullable |
| `preferred_date` | `date` |  Nullable |
