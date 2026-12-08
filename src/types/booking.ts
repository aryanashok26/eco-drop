export type PickupLocationType = 'Home' | 'Office' | 'College' | 'Other';

export type EWasteCategory =
  | 'Laptops & Computers'
  | 'Mobile Phones'
  | 'Printers'
  | 'Batteries'
  | 'Cables & Chargers'
  | 'Monitors & Electronics';

export type BookingStatus =
  | 'Pending Approval'
  | 'Confirmed'
  | 'Team Assigned'
  | 'Collected'
  | 'Processing'
  | 'Completed'
  | 'Rejected';

export const BOOKING_STATUSES: readonly BookingStatus[] = [
  'Pending Approval',
  'Confirmed',
  'Team Assigned',
  'Collected',
  'Processing',
  'Completed',
  'Rejected',
] as const;

export const PICKUP_LOCATION_TYPES: readonly PickupLocationType[] = [
  'Home',
  'Office',
  'College',
  'Other',
] as const;

export const EWASTE_CATEGORIES: readonly EWasteCategory[] = [
  'Laptops & Computers',
  'Mobile Phones',
  'Printers',
  'Batteries',
  'Cables & Chargers',
  'Monitors & Electronics',
] as const;

export const QUANTITY_OPTIONS: readonly string[] = [
  '1 - 2 items (Small, ~2 kg)',
  '3 - 5 items (Medium, ~6 kg)',
  '6 - 12 items (Bulk, ~15 kg)',
  '13+ items (Institutional, ~35 kg)',
] as const;

export const TIME_SLOTS: readonly string[] = [
  '09:00 AM - 11:30 AM',
  '12:00 PM - 02:30 PM',
  '03:00 PM - 05:30 PM',
  '06:00 PM - 08:00 PM',
] as const;

export const COLLECTION_TEAMS: readonly string[] = [
  'GreenFleet Alpha (North Zone)',
  'EcoRoute Beta (Central Zone)',
  'LeafVan Gamma (Campus & Tech Parks)',
  'UrbanDrop Delta (South Zone)',
] as const;

export interface StatusHistoryEntry {
  status: BookingStatus;
  timestamp: string;
  note?: string;
}

export interface Booking {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  pickupType: PickupLocationType;
  address: string;
  area: string;
  categories: EWasteCategory[];
  quantity: string;
  estimatedWeightKg: number;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
  imageDataUrl?: string;
  imageName?: string;
  status: BookingStatus;
  assignedTeam?: string;
  adminNotes?: string;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusHistoryEntry[];
}

export interface CreateBookingInput {
  fullName: string;
  phone: string;
  email: string;
  pickupType: PickupLocationType;
  address: string;
  area: string;
  categories: EWasteCategory[];
  quantity: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
  imageDataUrl?: string;
  imageName?: string;
}

export interface ImpactStats {
  totalBookings: number;
  pendingRequests: number;
  confirmedPickups: number;
  completedCollections: number;
  totalEWasteKg: number;
  sampleCount: number;
  liveCount: number;
}
