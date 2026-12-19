-- Permission-controlled cancellation for ALmajadV8.
-- Admin role settings are stored in school_data/settings:main.
create or replace function private.current_user_has_permission(p_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case
      when (s.payload->'settings'->'customRoleAccounts'->>u.id::text) is not null then (
        select coalesce((value->'permissions'->>p_key)::boolean, false)
        from jsonb_array_elements(coalesce(s.payload->'settings'->'customRoles', '[]'::jsonb)) as roles(value)
        where value->>'id' = s.payload->'settings'->'customRoleAccounts'->>u.id::text
        limit 1
      )
      else coalesce((s.payload->'perms'->u.role->>p_key)::boolean, false)
    end
    from public.user_profiles u
    join public.school_data s on s.id = 'settings:main' and s.record_type = 'settings'
    where u.id = (select auth.uid())
    limit 1
  ), false)
$$;
revoke all on function private.current_user_has_permission(text) from public, anon;
grant execute on function private.current_user_has_permission(text) to authenticated;

-- Parent cancellation is allowed only while the request is still in 'sent'
-- and only when the administration enabled the parent role's permission.
drop policy if exists "parents cancel own unstarted request" on public.school_data;
create policy "parents cancel own unstarted request"
on public.school_data for delete to authenticated
using (
  private.current_school_role() = 'parent'
  and record_type = 'request'
  and parent_id = (select auth.uid())
  and payload->>'status' = 'sent'
  and private.current_user_has_permission('cancelRequest')
);

-- Staff may remove a request from the board only with the separately granted
-- removeCall permission. Existing scoped permissions for other operation rows remain.
drop policy if exists "staff delete scoped operations" on public.school_data;
create policy "staff delete scoped operations"
on public.school_data for delete to authenticated
using (
  private.current_school_role() = any(array['teacher','screen','supervisor','counselor','deputy'])
  and record_type = any(array['request','pending','message','delay_notice'])
  and private.can_access_school_data(record_type, parent_id, class_name, id)
  and (record_type <> 'request' or private.current_user_has_permission('removeCall'))
);
