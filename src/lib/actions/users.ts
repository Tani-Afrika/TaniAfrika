'use server';

import { revalidatePath } from 'next/cache';

import { createAdminClient } from '@/lib/supabase/admin';
import { ALL_APP_ROLES } from '@/lib/auth/roles';
import { requireRoleAction } from '@/lib/auth/session';
import type { UserRole, ApprovalStatus } from '@/types/supabase';

const VALID_ROLES: readonly UserRole[] = ALL_APP_ROLES;
const VALID_APPROVAL_STATUSES: ApprovalStatus[] = ['pending', 'approved', 'rejected'];

export interface ActionResult {
  success: boolean;
  error?: string;
}

/**
 * Verifies the current session belongs to an active, MFA-verified admin.
 */
async function requireAdmin(): Promise<
  { ok: true; userId: string } | { ok: false; result: ActionResult }
> {
  const auth = await requireRoleAction(['admin']);
  if (!auth.ok) {
    return { ok: false, result: { success: false, error: auth.error } };
  }

  return { ok: true, userId: auth.ctx.user.id };
}

export async function updateUserRole(
  targetUserId: string,
  newRole: UserRole
): Promise<ActionResult> {
  if (!VALID_ROLES.includes(newRole)) {
    return { success: false, error: 'Invalid role.' };
  }

  const adminCheck = await requireAdmin();
  if (!adminCheck.ok) return adminCheck.result;

  // Optional safety: prevent an admin from accidentally demoting themselves.
  if (targetUserId === adminCheck.userId && newRole !== 'admin') {
    return {
      success: false,
      error: 'You cannot change your own role away from admin.',
    };
  }

  const adminClient = createAdminClient();

  const { data: previousProfile } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', targetUserId)
    .maybeSingle();

  const { error: updateError } = await adminClient
    .from('profiles')
    .update({ role: newRole })
    .eq('id', targetUserId);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  await adminClient.from('audit_events').insert({
    actor_id: adminCheck.userId,
    actor_role: 'admin',
    action: 'role_updated',
    resource_type: 'profiles',
    resource_id: targetUserId,
    before_data: previousProfile ? { role: previousProfile.role } : null,
    after_data: { role: newRole },
  });

  revalidatePath('/admin/clients');
  revalidatePath('/admin/drivers');
  revalidatePath('/admin');

  return { success: true };
}

export async function updateDriverApproval(
  driverId: string,
  newStatus: ApprovalStatus
): Promise<ActionResult> {
  if (!VALID_APPROVAL_STATUSES.includes(newStatus)) {
    return { success: false, error: 'Invalid approval status.' };
  }

  const adminCheck = await requireAdmin();
  if (!adminCheck.ok) return adminCheck.result;

  const adminClient = createAdminClient();

  // Confirm the target is actually a driver before touching approval_status.
  const { data: targetProfile, error: fetchError } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', driverId)
    .single();

  if (fetchError || !targetProfile) {
    return { success: false, error: 'Driver not found.' };
  }

  if (targetProfile.role !== 'driver') {
    return { success: false, error: 'This user is not a driver.' };
  }

  const updatePayload: { approval_status: ApprovalStatus; is_online?: boolean } = {
    approval_status: newStatus,
  };

  // If a driver is rejected or reset to pending while online, force them offline.
  if (newStatus !== 'approved') {
    updatePayload.is_online = false;
  }

  const { error: updateError } = await adminClient
    .from('profiles')
    .update(updatePayload)
    .eq('id', driverId);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  revalidatePath('/admin/drivers');
  revalidatePath('/admin');

  return { success: true };
}