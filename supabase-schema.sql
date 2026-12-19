-- مخطط Supabase لنظام انصراف مدارس المجد. شغّل الملف بعد نشر تحديث الموقع.
-- لا يحذف أي جدول أو بيانات قديمة.
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  role text not null check (role in ('admin','teacher','parent','supervisor','screen')),
  phone text not null default '',
  id_no text not null default '',
  class_name text not null default '',
  class_names text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.user_profiles add column if not exists phone text not null default '';
alter table public.user_profiles add column if not exists id_no text not null default '';
alter table public.user_profiles add column if not exists class_name text not null default '';
alter table public.user_profiles add column if not exists class_names text[] not null default '{}';

create table if not exists public.school_data (
  id text primary key,
  record_type text not null check (record_type in ('student','student_photo','request','pending','history','message','delay_notice','class','settings')),
  parent_id uuid references public.user_profiles(id) on delete set null,
  class_name text not null default '',
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
create index if not exists school_data_scope_idx on public.school_data(record_type, parent_id, class_name);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create or replace function private.current_school_role()
returns text language sql stable security definer set search_path = ''
as $$ select role from public.user_profiles where id = (select auth.uid()) and (select auth.uid()) is not null $$;
create or replace function private.is_school_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce(private.current_school_role() = 'admin', false) $$;
create or replace function private.can_access_school_data(p_type text, p_parent uuid, p_class text, p_record_id text)
returns boolean language sql stable security definer set search_path = ''
as $$
 select case
  when (select auth.uid()) is null then false
  when private.is_school_admin() then true
  when private.current_school_role() = 'parent' then p_parent = (select auth.uid()) or p_type = 'class'
  when private.current_school_role() in ('teacher','screen') then
    p_type in ('student','student_photo','request','pending','message','delay_notice','class') and exists (
      select 1 from public.user_profiles u where u.id = (select auth.uid())
      and (u.class_name = p_class or p_class = any(u.class_names))
    )
  when private.current_school_role() = 'supervisor' then
    p_type in ('request','message','delay_notice') or (p_type = 'student' and exists (
      select 1 from public.school_data r where r.record_type = 'request'
      and r.payload->>'sid' = substring(p_record_id from 9)
      and r.payload->>'status' in ('sent','onway')
    ))
  else false end
$$;
revoke all on function private.current_school_role() from public, anon;
revoke all on function private.is_school_admin() from public, anon;
revoke all on function private.can_access_school_data(text,uuid,text,text) from public, anon;
grant execute on function private.current_school_role() to authenticated;
grant execute on function private.is_school_admin() to authenticated;
grant execute on function private.can_access_school_data(text,uuid,text,text) to authenticated;

alter table public.user_profiles enable row level security;
alter table public.school_data enable row level security;
-- إزالة سياسات النسخة التجريبية التي كانت تسمح بقراءة حالة المدرسة كاملة.
drop policy if exists "bootstrap first school admin" on public.user_profiles;
drop policy if exists "admins manage profiles" on public.user_profiles;
drop policy if exists "users read own profile" on public.user_profiles;
drop policy if exists "school members read state" on public.school_state;
drop policy if exists "admins manage state" on public.school_state;
drop policy if exists "school members read records" on public.school_records;
drop policy if exists "admins manage all records" on public.school_records;
drop policy if exists "school staff update operational records" on public.school_records;
drop policy if exists "parents update own operational records" on public.school_records;
drop policy if exists "parents update own operations" on public.school_data;
drop policy if exists "parents delete own operations" on public.school_data;
drop policy if exists "parents update own student photo" on public.school_data;
drop policy if exists "parents insert own student photo" on public.school_data;
drop policy if exists "parents delete own student photo" on public.school_data;
revoke all on function public.current_school_role() from public, anon, authenticated;
revoke all on function public.is_school_admin() from public, anon, authenticated;
drop function if exists public.current_school_role();
drop function if exists public.is_school_admin();
drop policy if exists "school members read data profiles" on public.user_profiles;
drop policy if exists "admins manage data profiles" on public.user_profiles;
drop policy if exists "staff read contact profiles" on public.user_profiles;
drop policy if exists "admins manage school data" on public.school_data;
drop policy if exists "members read scoped school data" on public.school_data;
drop policy if exists "members insert scoped school data" on public.school_data;
drop policy if exists "members update scoped school data" on public.school_data;
drop policy if exists "members delete scoped school data" on public.school_data;
drop policy if exists "members read own or permitted profiles" on public.user_profiles;
drop policy if exists "admins manage school profiles" on public.user_profiles;
drop policy if exists "staff insert scoped operations" on public.school_data;
drop policy if exists "staff update scoped operations" on public.school_data;
drop policy if exists "staff delete scoped operations" on public.school_data;
drop policy if exists "parents insert own operations" on public.school_data;
drop policy if exists "parents delete own pending links" on public.school_data;

create policy "members read own or permitted profiles" on public.user_profiles for select to authenticated
using (id = (select auth.uid()) or private.is_school_admin() or private.current_school_role() in ('teacher','screen','supervisor'));
create policy "admins manage school profiles" on public.user_profiles for all to authenticated
using (private.is_school_admin()) with check (private.is_school_admin());
create or replace view public.school_contacts with (security_invoker = true) as
select id, username, display_name, role, phone, class_name, class_names from public.user_profiles;

create policy "members read scoped school data" on public.school_data for select to authenticated
using (private.can_access_school_data(record_type, parent_id, class_name, id));
create policy "admins manage school data" on public.school_data for all to authenticated
using (private.is_school_admin()) with check (private.is_school_admin());
create policy "staff insert scoped operations" on public.school_data for insert to authenticated
with check (private.current_school_role() in ('teacher','screen','supervisor') and record_type in ('request','pending','message','delay_notice') and private.can_access_school_data(record_type,parent_id,class_name,id));
create policy "staff update scoped operations" on public.school_data for update to authenticated
using (private.current_school_role() in ('teacher','screen','supervisor') and record_type in ('request','pending','message','delay_notice') and private.can_access_school_data(record_type,parent_id,class_name,id))
with check (private.current_school_role() in ('teacher','screen','supervisor') and record_type in ('request','pending','message','delay_notice') and private.can_access_school_data(record_type,parent_id,class_name,id));
create policy "staff delete scoped operations" on public.school_data for delete to authenticated
using (private.current_school_role() in ('teacher','screen','supervisor') and record_type in ('request','pending','message','delay_notice') and private.can_access_school_data(record_type,parent_id,class_name,id));
create policy "parents insert own operations" on public.school_data for insert to authenticated
with check (private.current_school_role() = 'parent' and record_type in ('request','pending','message','delay_notice') and parent_id = (select auth.uid()));
create policy "parents delete own pending links" on public.school_data for delete to authenticated
using (private.current_school_role() = 'parent' and record_type = 'pending' and parent_id = (select auth.uid()));
create policy "parents insert own student photo" on public.school_data for insert to authenticated
with check (private.current_school_role() = 'parent' and record_type = 'student_photo' and parent_id = (select auth.uid()));
create policy "parents update own student photo" on public.school_data for update to authenticated
using (private.current_school_role() = 'parent' and record_type = 'student_photo' and parent_id = (select auth.uid()))
with check (private.current_school_role() = 'parent' and record_type = 'student_photo' and parent_id = (select auth.uid()));
create policy "parents delete own student photo" on public.school_data for delete to authenticated
using (private.current_school_role() = 'parent' and record_type = 'student_photo' and parent_id = (select auth.uid()));

grant select, insert, update, delete on public.user_profiles, public.school_data to authenticated;
grant select on public.school_contacts to authenticated;
-- Legacy tables remain untouched and are no longer used by the updated app.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='school_data') then
    alter publication supabase_realtime add table public.school_data;
  end if;
end $$;
create or replace function private.validate_parent_school_data_insert()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare student_class text;
begin
  -- Trusted Edge Functions use the service_role key and have no auth.uid().
  -- Allow those server-side inserts (for example, parent approval) to proceed.
  if coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role' then
    return new;
  end if;
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  if private.current_school_role() = 'parent' and new.record_type in ('request','delay_notice') then
    select class_name into student_class from public.school_data
    where id = 'student:' || (new.payload->>'sid') and record_type='student'
      and parent_id = (select auth.uid());
    if student_class is null then raise exception 'The student is not linked to this parent'; end if;
    new.parent_id := (select auth.uid());
    new.class_name := student_class;
  end if;
  return new;
end
$$;
revoke all on function private.validate_parent_school_data_insert() from public, anon;
grant execute on function private.validate_parent_school_data_insert() to authenticated;
drop trigger if exists validate_parent_school_data_insert on public.school_data;
create trigger validate_parent_school_data_insert before insert on public.school_data
for each row execute function private.validate_parent_school_data_insert();




-- Parent self-registration queue; approved requests become Auth profiles and students.
create table if not exists public.parent_signup_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  email text not null,
  username text not null,
  display_name text not null,
  phone text not null default '',
  id_no text not null check (id_no ~ '^[12][0-9]{9}$'),
  children jsonb not null check (jsonb_typeof(children) = 'array' and jsonb_array_length(children) between 1 and 10),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);
create unique index if not exists parent_signup_pending_email_uq on public.parent_signup_requests (lower(email)) where status = 'pending';
create unique index if not exists parent_signup_pending_id_uq on public.parent_signup_requests (id_no) where status = 'pending';
create index if not exists parent_signup_status_time_idx on public.parent_signup_requests (status, submitted_at desc);
alter table public.parent_signup_requests enable row level security;
revoke all on public.parent_signup_requests from public, anon;
grant select on public.parent_signup_requests to authenticated;
grant select, insert, update, delete on public.parent_signup_requests to service_role;
drop policy if exists "parents read own signup request" on public.parent_signup_requests;
create policy "parents read own signup request" on public.parent_signup_requests for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "admins manage parent signup requests" on public.parent_signup_requests;
create policy "admins manage parent signup requests" on public.parent_signup_requests for all to authenticated using ((select private.is_school_admin())) with check ((select private.is_school_admin()));


-- Added school roles and teacher grade band.
alter table public.user_profiles add column if not exists teaching_band text not null default '';
alter table public.user_profiles drop constraint if exists user_profiles_role_check;
alter table public.user_profiles add constraint user_profiles_role_check check (role in ('admin','teacher','parent','supervisor','screen','counselor','deputy'));
alter table public.user_profiles drop constraint if exists user_profiles_teaching_band_check;
alter table public.user_profiles add constraint user_profiles_teaching_band_check check (teaching_band in ('','lower','upper'));
create or replace function private.can_access_school_data(p_type text, p_parent uuid, p_class text, p_record_id text)
returns boolean language sql stable security definer set search_path = '' as $$
 select case when (select auth.uid()) is null then false when private.is_school_admin() then true
 when private.current_school_role() = 'parent' then p_parent = (select auth.uid()) or p_type = 'class'
 when private.current_school_role() in ('teacher','screen','counselor','deputy') then p_type in ('student','student_photo','request','pending','message','delay_notice','class') and exists (select 1 from public.user_profiles u where u.id = (select auth.uid()) and (u.class_name = p_class or p_class = any(u.class_names)))
 when private.current_school_role() = 'supervisor' then p_type in ('request','message','delay_notice') or (p_type = 'student' and exists (select 1 from public.school_data r where r.record_type='request' and r.payload->>'sid'=substring(p_record_id from 9) and r.payload->>'status' in ('sent','onway')))
 else false end $$;
create or replace view public.school_contacts with (security_invoker = true) as select id,username,display_name,role,phone,class_name,class_names,teaching_band from public.user_profiles;
drop policy if exists "members read own or permitted profiles" on public.user_profiles;
create policy "members read own or permitted profiles" on public.user_profiles for select to authenticated using (id=(select auth.uid()) or private.is_school_admin() or private.current_school_role() in ('teacher','screen','supervisor','counselor','deputy'));
drop policy if exists "staff insert scoped operations" on public.school_data;
create policy "staff insert scoped operations" on public.school_data for insert to authenticated with check (private.current_school_role() in ('teacher','screen','supervisor','counselor','deputy') and record_type in ('request','pending','message','delay_notice') and private.can_access_school_data(record_type,parent_id,class_name,id));
drop policy if exists "staff update scoped operations" on public.school_data;
create policy "staff update scoped operations" on public.school_data for update to authenticated using (private.current_school_role() in ('teacher','screen','supervisor','counselor','deputy') and record_type in ('request','pending','message','delay_notice') and private.can_access_school_data(record_type,parent_id,class_name,id)) with check (private.current_school_role() in ('teacher','screen','supervisor','counselor','deputy') and record_type in ('request','pending','message','delay_notice') and private.can_access_school_data(record_type,parent_id,class_name,id));
drop policy if exists "staff delete scoped operations" on public.school_data;
create policy "staff delete scoped operations" on public.school_data for delete to authenticated using (private.current_school_role() in ('teacher','screen','supervisor','counselor','deputy') and record_type in ('request','pending','message','delay_notice') and private.can_access_school_data(record_type,parent_id,class_name,id));

-- Edge Functions use the service role for server-side account and signup operations.
grant select, insert, update, delete on public.user_profiles, public.school_data, public.parent_signup_requests to service_role;
