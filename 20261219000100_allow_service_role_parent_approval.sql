-- Parent approval runs in the trusted admin-manage-account Edge Function.
-- Its service_role request has no auth.uid(); permit that trusted server context
-- through the parent-specific insert trigger while retaining authenticated checks.
create or replace function private.validate_parent_school_data_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  student_class text;
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role' then
    return new;
  end if;

  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;

  if private.current_school_role() = 'parent'
     and new.record_type in ('request', 'delay_notice') then
    select class_name into student_class
    from public.school_data
    where id = 'student:' || (new.payload->>'sid')
      and record_type = 'student'
      and parent_id = (select auth.uid());

    if student_class is null then
      raise exception 'The student is not linked to this parent';
    end if;

    new.parent_id := (select auth.uid());
    new.class_name := student_class;
  end if;

  return new;
end;
$$;

revoke all on function private.validate_parent_school_data_insert() from public, anon;
grant execute on function private.validate_parent_school_data_insert() to authenticated, service_role;
