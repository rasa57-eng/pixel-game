import type { RsvpSubmission, WishItem } from '../types/wedding';

/**
 * Service abstraction untuk RSVP & Guest Wishes.
 * Saat ini berjalan dalam MOCK_MODE lokal (belum terhubung ke backend/Supabase).
 * Data TIDAK tersimpan permanen lintas perangkat hingga endpoint produksi dihubungkan.
 */
export const IS_MOCK_MODE = true;

export interface RsvpServiceResult {
  ok: boolean;
  isMock: boolean;
  item?: WishItem;
  error?: string;
}

const mockStore: WishItem[] = [];

export async function submitRsvp(payload: RsvpSubmission): Promise<RsvpServiceResult> {
  const name = payload.guestName.trim();
  if (name.length < 2) {
    return { ok: false, isMock: IS_MOCK_MODE, error: 'Nama tamu minimal 2 karakter.' };
  }
  if (payload.attendance === 'attending' && (payload.guestCount < 1 || payload.guestCount > 5)) {
    return { ok: false, isMock: IS_MOCK_MODE, error: 'Jumlah tamu harus antara 1 sampai 5 orang.' };
  }

  // Simulasi latency jaringan agar loading state teruji
  await new Promise((res) => setTimeout(res, 550));

  const item: WishItem = {
    id: `mock-${Date.now()}`,
    guestName: name,
    attendance: payload.attendance,
    message: payload.message.trim(),
    createdAt: new Date().toISOString(),
    isMock: true,
  };
  mockStore.unshift(item);

  return { ok: true, isMock: IS_MOCK_MODE, item };
}

export function getMockWishes(): WishItem[] {
  return [...mockStore];
}
