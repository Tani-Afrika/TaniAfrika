-- Enable multi-role accounts (e.g. an admin user also holding 'driver' and 'client' roles)
-- to operate across portals using public.user_roles rather than only profiles.role.

create or replace function private.is_approved_driver()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.driver_profiles dp
    join public.profiles p on p.id = dp.user_id
    where dp.user_id = (select auth.uid())
      and private.has_role('driver'::public.app_role)
      and dp.approval_status = 'approved'::public.approval_status
      and p.account_status = 'active'::public.account_status
      and p.is_active
  );
$$;

create or replace view public.profiles_public
with (security_barrier = true)
as
select
  p.id,
  p.full_name,
  p.avatar_url,
  p.role,
  coalesce(dp.average_rating, 0) as average_rating,
  coalesce(dp.rating_count, 0) as rating_count,
  coalesce(dp.completed_orders, 0) as completed_orders
from public.profiles p
left join public.driver_profiles dp on dp.user_id = p.id
where p.is_active
  and p.account_status = 'active'::public.account_status
  and (
    exists (
      select 1
      from public.user_roles ur
      where ur.user_id = p.id
        and ur.role = 'client'::public.app_role
        and ur.revoked_at is null
    )
    or (
      exists (
        select 1
        from public.user_roles ur
        where ur.user_id = p.id
          and ur.role = 'driver'::public.app_role
          and ur.revoked_at is null
      )
      and dp.approval_status = 'approved'::public.approval_status
    )
  );

comment on view public.profiles_public is
  'Deliberately limited marketplace identity. Never add phone, email, document or location fields.';

-- Controlled admin-only helper to grant or revoke additional roles in public.user_roles
-- without changing the user primary profiles.role, while keeping an audit record.
create or replace function public.set_user_role_membership(
  p_user_id uuid,
  p_role public.app_role,
  p_enabled boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
begin
  if coalesce((select auth.role()), '') <> 'service_role' and not private.is_admin() then
    raise exception 'Admin authorization required';
  end if;

  if p_enabled then
    insert into public.user_roles (user_id, role, granted_by, granted_at, revoked_at)
    values (p_user_id, p_role, v_actor, now(), null)
    on conflict (user_id, role) do update
      set revoked_at = null,
          granted_by = coalesce(excluded.granted_by, public.user_roles.granted_by),
          granted_at = now();

    if p_role = 'driver'::public.app_role then
      insert into public.driver_profiles (user_id)
      values (p_user_id)
      on conflict (user_id) do nothing;
    end if;
  else
    update public.user_roles
    set revoked_at = now()
    where user_id = p_user_id
      and role = p_role
      and revoked_at is null;
  end if;

  insert into public.audit_events (
    actor_id,
    actor_role,
    action,
    resource_type,
    resource_id,
    after_data
  ) values (
    v_actor,
    case when v_actor is not null then 'admin'::public.app_role else null end,
    case when p_enabled then 'role_granted' else 'role_revoked' end,
    'user_roles',
    p_user_id,
    jsonb_build_object('role', p_role, 'enabled', p_enabled)
  );
end;
$$;

revoke execute on function public.set_user_role_membership(uuid, public.app_role, boolean) from public, anon;
grant execute on function public.set_user_role_membership(uuid, public.app_role, boolean) to authenticated, service_role;
