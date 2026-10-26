-- Safe, repeatable Panter schema setup. This migration never drops tables or data.

create table if not exists public.users (
    id text primary key,
    email text not null,
    password_hash text not null,
    name text not null,
    role text not null,
    department text,
    phone text,
    active boolean not null default true,
    extra_data jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);

create table if not exists public.panter_admin_requests (
    id text primary key,
    type text not null,
    payload jsonb not null default '{}'::jsonb,
    source text not null default 'panter-ai',
    status text not null default 'New',
    extra_data jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.panter_cvs (
    id text primary key,
    candidate_name text not null,
    email text,
    phone text,
    file_name text not null,
    mime_type text not null,
    storage_path text,
    ai_score integer,
    status text not null default 'New',
    notes text,
    created_by text,
    extra_data jsonb not null default '{}'::jsonb,
    interview_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.users add column if not exists department text;
alter table public.users add column if not exists phone text;
alter table public.users add column if not exists active boolean not null default true;
alter table public.users add column if not exists extra_data jsonb not null default '{}'::jsonb;
alter table public.users add column if not exists created_at timestamptz not null default now();

alter table public.panter_admin_requests add column if not exists type text;
alter table public.panter_admin_requests add column if not exists payload jsonb not null default '{}'::jsonb;
alter table public.panter_admin_requests add column if not exists source text not null default 'panter-ai';
alter table public.panter_admin_requests add column if not exists status text not null default 'New';
alter table public.panter_admin_requests add column if not exists extra_data jsonb not null default '{}'::jsonb;
alter table public.panter_admin_requests add column if not exists created_at timestamptz not null default now();
alter table public.panter_admin_requests add column if not exists updated_at timestamptz not null default now();

alter table public.panter_cvs add column if not exists candidate_name text;
alter table public.panter_cvs add column if not exists email text;
alter table public.panter_cvs add column if not exists phone text;
alter table public.panter_cvs add column if not exists file_name text;
alter table public.panter_cvs add column if not exists mime_type text;
alter table public.panter_cvs add column if not exists storage_path text;
alter table public.panter_cvs add column if not exists ai_score integer;
alter table public.panter_cvs add column if not exists status text not null default 'New';
alter table public.panter_cvs add column if not exists notes text;
alter table public.panter_cvs add column if not exists created_by text;
alter table public.panter_cvs add column if not exists extra_data jsonb not null default '{}'::jsonb;
alter table public.panter_cvs add column if not exists interview_at timestamptz;
alter table public.panter_cvs add column if not exists created_at timestamptz not null default now();
alter table public.panter_cvs add column if not exists updated_at timestamptz not null default now();

do $$
begin
    if exists (
        select 1
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'panter_cvs'
          and column_name = 'data_uri'
    ) then
        alter table public.panter_cvs alter column data_uri drop not null;
    end if;
end $$;

create table if not exists public.panter_admin_notifications (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_ai_documents (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_ai_feedback (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_ai_knowledge (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_ai_training_runs (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_chat_messages (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_inspection_history (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_inspection_reports (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_operations_calendar (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_projects (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_shift_plan_audit (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_shift_plans (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_support_assignments (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_support_audit (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);
create table if not exists public.panter_support_requests (
    id text primary key,
    data jsonb not null default '{}'::jsonb
);

create index if not exists users_email_idx on public.users (lower(email));
create index if not exists panter_admin_requests_type_status_idx
    on public.panter_admin_requests (type, status);
create index if not exists panter_cvs_status_created_at_idx
    on public.panter_cvs (status, created_at desc);
create index if not exists panter_chat_messages_session_id_idx
    on public.panter_chat_messages ((data->>'session_id'));
create index if not exists panter_operations_calendar_date_idx
    on public.panter_operations_calendar ((data->>'date'));
create index if not exists panter_projects_status_idx
    on public.panter_projects ((data->>'project_status'));
create index if not exists panter_shift_plans_project_idx
    on public.panter_shift_plans ((data->>'project'));
create index if not exists panter_support_requests_status_date_idx
    on public.panter_support_requests ((data->>'status'), (data->>'date'));

do $$
declare
    table_name text;
begin
    foreach table_name in array array[
        'users',
        'panter_admin_requests',
        'panter_cvs',
        'panter_admin_notifications',
        'panter_ai_documents',
        'panter_ai_feedback',
        'panter_ai_knowledge',
        'panter_ai_training_runs',
        'panter_chat_messages',
        'panter_inspection_history',
        'panter_inspection_reports',
        'panter_operations_calendar',
        'panter_projects',
        'panter_shift_plan_audit',
        'panter_shift_plans',
        'panter_support_assignments',
        'panter_support_audit',
        'panter_support_requests'
    ]
    loop
        execute format('alter table public.%I enable row level security', table_name);
        execute format('grant select, insert, update, delete on table public.%I to service_role', table_name);
        if not exists (
            select 1
            from pg_policies
            where schemaname = 'public'
              and tablename = table_name
              and policyname = 'panter_backend_service_role'
        ) then
            execute format(
                'create policy panter_backend_service_role on public.%I for all to service_role using (true) with check (true)',
                table_name
            );
        end if;
    end loop;
end $$;

-- Keep CV objects private. Existing buckets are left unchanged; verify their privacy
-- in the Dashboard if pantercv already exists.
insert into storage.buckets (id, name, public)
values ('pantercv', 'pantercv', false)
on conflict (id) do nothing;

comment on table public.panter_chat_messages is
    'Canonical source for Panter AI message history; ai_conversations is not dual-written.';
