-- GC POWER SOLUTION — Supabase PostgreSQL Schema
-- Run this script once in your Supabase Dashboard -> SQL Editor

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  enquiry_number text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'New',
  admin_notes text not null default '',
  customer jsonb not null,
  requirement text not null,
  capacity text not null,
  custom_capacity text,
  rental_details jsonb,
  service_details jsonb,
  amc_details jsonb,
  general_details jsonb
);

create index if not exists idx_enquiries_created_at
  on public.enquiries (created_at desc);

create index if not exists idx_enquiries_status
  on public.enquiries (status);

create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  enquiry_number text not null,
  customer_name text not null,
  company_name text not null,
  requirement text not null,
  capacity text not null,
  mobile_number text not null,
  created_at timestamptz not null default now(),
  read boolean not null default false,
  message text not null
);

create index if not exists idx_admin_notifications_created_at
  on public.admin_notifications (created_at desc);

-- Enable Row Level Security so public client keys cannot read/modify customer PII.
-- Server-side requests using SUPABASE_SECRET_KEY bypass RLS securely on the backend.
alter table public.enquiries enable row level security;
alter table public.admin_notifications enable row level security;

create table if not exists public.staff_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  full_name text not null,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  password_salt text not null,
  password_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create index if not exists idx_staff_users_username
  on public.staff_users (username);

alter table public.staff_users enable row level security;
