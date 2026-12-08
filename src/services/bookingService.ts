import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SAMPLE_BOOKINGS } from '../data/mockBookings';
import type {
  Booking,
  BookingStatus,
  CreateBookingInput,
  ImpactStats,
} from '../types/booking';

const STORAGE_KEY = 'ecodrop_bookings_v1';
export const BOOKINGS_UPDATED_EVENT = 'ecodrop:bookings-updated';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let supabaseClient: SupabaseClient | null = null;
if (supabaseUrl && supabaseAnonKey) {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
}

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseClient);
}

function estimateWeightFromQuantity(quantity: string, categoriesCount: number): number {
  if (quantity.includes('13+')) return 32 + categoriesCount * 2;
  if (quantity.includes('6 - 12')) return 14 + categoriesCount;
  if (quantity.includes('3 - 5')) return 5 + categoriesCount;
  return 2 + categoriesCount;
}

function generateBookingId(existingIds: Set<string>): string {
  const year = new Date().getFullYear();
  for (let i = 0; i < 20; i++) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const candidate = `ECO-${year}-${randomNum}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `ECO-${year}-${Date.now().toString().slice(-4)}`;
}

function readLocalBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_BOOKINGS));
      return [...SAMPLE_BOOKINGS];
    }
    const parsed = JSON.parse(raw) as Booking[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_BOOKINGS));
      return [...SAMPLE_BOOKINGS];
    }
    return parsed;
  } catch {
    return [...SAMPLE_BOOKINGS];
  }
}

function writeLocalBookings(bookings: Booking[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    window.dispatchEvent(new CustomEvent(BOOKINGS_UPDATED_EVENT));
  } catch {
    // Handle storage quota limits gracefully
    const trimmed = bookings.map((b) => ({
      ...b,
      imageDataUrl: b.imageDataUrl && b.imageDataUrl.length > 50000 ? undefined : b.imageDataUrl,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent(BOOKINGS_UPDATED_EVENT));
  }
}

export async function getAllBookings(): Promise<Booking[]> {
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('bookings')
        .select('*')
        .order('createdAt', { ascending: false });

      if (!error && Array.isArray(data)) {
        return data as Booking[];
      }
    } catch {
      // Fallback to localStorage seamlessly if Supabase table is unavailable
    }
  }

  return readLocalBookings().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getBookingById(bookingId: string): Promise<Booking | null> {
  const normalized = bookingId.trim().toUpperCase();
  if (!normalized) return null;

  const bookings = await getAllBookings();
  return bookings.find((b) => b.id.toUpperCase() === normalized) ?? null;
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const existing = await getAllBookings();
  const existingIds = new Set(existing.map((b) => b.id));
  const now = new Date().toISOString();

  const newBooking: Booking = {
    id: generateBookingId(existingIds),
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    pickupType: input.pickupType,
    address: input.address.trim(),
    area: input.area.trim(),
    categories: input.categories,
    quantity: input.quantity,
    estimatedWeightKg: estimateWeightFromQuantity(input.quantity, input.categories.length),
    preferredDate: input.preferredDate,
    preferredTimeSlot: input.preferredTimeSlot,
    instructions: input.instructions?.trim() || undefined,
    imageDataUrl: input.imageDataUrl,
    imageName: input.imageName,
    status: 'Pending Approval',
    isSample: false,
    createdAt: now,
    updatedAt: now,
    statusHistory: [
      {
        status: 'Pending Approval',
        timestamp: now,
        note: 'Pickup request submitted and awaiting coordinator approval.',
      },
    ],
  };

  if (supabaseClient) {
    try {
      const { error } = await supabaseClient.from('bookings').insert(newBooking);
      if (!error) {
        window.dispatchEvent(new CustomEvent(BOOKINGS_UPDATED_EVENT));
        return newBooking;
      }
    } catch {
      // Fallback to localStorage
    }
  }

  const updated = [newBooking, ...existing];
  writeLocalBookings(updated);
  return newBooking;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  options?: { assignedTeam?: string; adminNotes?: string; note?: string }
): Promise<Booking | null> {
  const existing = await getAllBookings();
  const targetIndex = existing.findIndex((b) => b.id === id);
  if (targetIndex === -1) return null;

  const current = existing[targetIndex];
  const now = new Date().toISOString();

  const updatedHistory =
    current.status !== status || options?.note
      ? [
          ...current.statusHistory,
          {
            status,
            timestamp: now,
            note: options?.note ?? `Status updated to ${status}.`,
          },
        ]
      : current.statusHistory;

  const updatedBooking: Booking = {
    ...current,
    status,
    assignedTeam: options?.assignedTeam !== undefined ? options.assignedTeam : current.assignedTeam,
    adminNotes: options?.adminNotes !== undefined ? options.adminNotes : current.adminNotes,
    updatedAt: now,
    statusHistory: updatedHistory,
  };

  if (supabaseClient) {
    try {
      const { error } = await supabaseClient
        .from('bookings')
        .update({
          status: updatedBooking.status,
          assignedTeam: updatedBooking.assignedTeam,
          adminNotes: updatedBooking.adminNotes,
          updatedAt: updatedBooking.updatedAt,
          statusHistory: updatedBooking.statusHistory,
        })
        .eq('id', id);

      if (!error) {
        window.dispatchEvent(new CustomEvent(BOOKINGS_UPDATED_EVENT));
        return updatedBooking;
      }
    } catch {
      // Fallback to localStorage
    }
  }

  const nextBookings = [...existing];
  nextBookings[targetIndex] = updatedBooking;
  writeLocalBookings(nextBookings);
  return updatedBooking;
}

export async function resetDemoBookings(): Promise<Booking[]> {
  const seeded = [...SAMPLE_BOOKINGS];
  writeLocalBookings(seeded);
  return seeded;
}

export function computeImpactStats(bookings: Booking[]): ImpactStats {
  const collectedStatuses: BookingStatus[] = ['Collected', 'Processing', 'Completed'];

  const totalBookings = bookings.length;
  const pendingRequests = bookings.filter((b) => b.status === 'Pending Approval').length;
  const confirmedPickups = bookings.filter((b) =>
    ['Confirmed', 'Team Assigned'].includes(b.status)
  ).length;
  const completedCollections = bookings.filter((b) => b.status === 'Completed').length;
  const totalEWasteKg = bookings
    .filter((b) => collectedStatuses.includes(b.status))
    .reduce((sum, item) => sum + item.estimatedWeightKg, 0);

  const sampleCount = bookings.filter((b) => b.isSample).length;
  const liveCount = bookings.filter((b) => !b.isSample).length;

  return {
    totalBookings,
    pendingRequests,
    confirmedPickups,
    completedCollections,
    totalEWasteKg,
    sampleCount,
    liveCount,
  };
}
