import type { OrderStatus, BidStatus, VehicleType } from '@/types/supabase';

export function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString));
}

export function formatRelativeTime(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  const diffMs = Date.now() - new Date(dateString).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d ago`;
}

export const ORDER_STATUS_STYLES: Record<OrderStatus, { label: string; bg: string; text: string }> = {
  draft: { label: 'Draft', bg: '#EAE1DA', text: '#3F4943' },
  pending: { label: 'Pending', bg: '#FEF3C7', text: '#705100' },
  payment_pending: { label: 'Awaiting Payment', bg: '#FEF3C7', text: '#705100' },
  assigned: { label: 'Assigned', bg: '#D6F8DF', text: '#006044' },
  driver_en_route: { label: 'Driver En Route', bg: '#D6F8DF', text: '#006044' },
  arrived: { label: 'Driver Arrived', bg: '#D6F8DF', text: '#006044' },
  loading: { label: 'Loading', bg: '#FDE68A', text: '#705100' },
  picked_up: { label: 'Picked Up', bg: '#FDE68A', text: '#705100' },
  in_transit: { label: 'In Transit', bg: '#D4A244', text: '#1F1B17' },
  delivered: { label: 'Delivered', bg: '#D6F8DF', text: '#006044' },
  completed: { label: 'Completed', bg: '#EAE1DA', text: '#2A2A28' },
  cancelled: { label: 'Cancelled', bg: '#FFDAD6', text: '#BA1A1A' },
  disputed: { label: 'Disputed', bg: '#FFDAD6', text: '#BA1A1A' },
};

export const BID_STATUS_STYLES: Record<BidStatus, { label: string; bg: string; text: string }> = {
  pending: { label: 'Pending', bg: '#FEF3C7', text: '#705100' },
  accepted: { label: 'Accepted', bg: '#D6F8DF', text: '#006044' },
  rejected: { label: 'Rejected', bg: '#FFDAD6', text: '#BA1A1A' },
  withdrawn: { label: 'Withdrawn', bg: '#EAE1DA', text: '#3F4943' },
  expired: { label: 'Expired', bg: '#EAE1DA', text: '#7A9080' },
};

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  motorcycle: 'Motorcycle',
  tuktuk: 'Tuk Tuk',
  pickup: 'Pickup',
  van: 'Van',
  truck_small: 'Small Truck',
  truck_large: 'Large Truck',
};

export function getClientOrderStatusLine(status: OrderStatus, driverName?: string | null): string {
  const label = ORDER_STATUS_STYLES[status].label;
  const name = driverName?.trim() || 'Your driver';

  switch (status) {
    case 'draft':
      return `${label}: this booking is not posted yet.`;
    case 'pending':
      return `${label}: drivers nearby can still send bids.`;
    case 'payment_pending':
      return `${label}: money stays held until delivery.`;
    case 'assigned':
      return `${label}: ${name} has this trip and is getting ready.`;
    case 'driver_en_route':
      return `${label}: ${name} is heading to pickup.`;
    case 'arrived':
      return `${label}: ${name} is at pickup.`;
    case 'loading':
      return `${label}: ${name} is loading your goods.`;
    case 'picked_up':
      return `${label}: your goods are on the vehicle.`;
    case 'in_transit':
      return `${label}: ${name} is heading to drop-off.`;
    case 'delivered':
      return `${label}: your goods have arrived.`;
    case 'completed':
      return `${label}: this trip is finished.`;
    case 'cancelled':
      return `${label}: this order is no longer active.`;
    case 'disputed':
      return `${label}: this order is under review.`;
  }
}
