-- Grant multi-portal access ('admin', 'driver', 'client') to active admin accounts
-- and ensure an approved driver_profiles row so admins can switch between
-- Admin Console, Driver Workspace, and Client Portal using AuthenticatedPortalSwitcher.

do $$
declare
  v_admin_id uuid;
  v_role public.app_role;
begin
  for v_admin_id in
    select distinct p.id
    from public.profiles p
    where p.is_active
      and p.account_status = 'active'::public.account_status
      and (
        p.role = 'admin'::public.app_role
        or exists (
          select 1
          from public.user_roles ur
          where ur.user_id = p.id
            and ur.role = 'admin'::public.app_role
            and ur.revoked_at is null
        )
      )
  loop
    foreach v_role in array array[
      'admin'::public.app_role,
      'driver'::public.app_role,
      'client'::public.app_role
    ]
    loop
      insert into public.user_roles (user_id, role, granted_by, granted_at, revoked_at)
      values (v_admin_id, v_role, v_admin_id, now(), null)
      on conflict (user_id, role) do update
        set revoked_at = null,
            granted_by = coalesce(public.user_roles.granted_by, excluded.granted_by),
            granted_at = now();
    end loop;

    insert into public.driver_profiles (user_id, approval_status)
    values (v_admin_id, 'approved'::public.approval_status)
    on conflict (user_id) do update
      set approval_status = 'approved'::public.approval_status;

    insert into public.audit_events (
      actor_id,
      actor_role,
      action,
      resource_type,
      resource_id,
      after_data
    ) values (
      null,
      null,
      'role_granted',
      'user_roles',
      v_admin_id,
      jsonb_build_object(
        'roles', array['admin', 'driver', 'client'],
        'driver_approval_status', 'approved',
        'source', '20261228174500_grant_admin_driver_client_roles'
      )
    );
  end loop;
end;
$$;
