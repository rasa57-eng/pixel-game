export interface PersonProfile {
  fullName: string;
  nickname: string;
  bio: string;
  parents: string;
  photoUrl: string | null;
}

export interface GuestPersonalization {
  slug: string;
  displayName: string;
  greetingPrefix: string;
  status: 'pending' | 'opened' | 'rsvp_submitted';
}

export interface WeddingEventItem {
  id: 'akad' | 'resepsi';
  title: string;
  dateIso: string; // Kosong/placeholder jika belum final
  dateLabel: string;
  timeLabel: string;
  timezone: string;
  venueName: string;
  address: string;
  mapsUrl: string;
  notes?: string;
}

export interface StoryChapter {
  id: string;
  order: number;
  period: string;
  title: string;
  narrative: string;
  assetHint?: string;
}

export interface GiftAccount {
  id: string;
  provider: string;
  accountName: string;
  accountNumber: string;
}

export interface RsvpSubmission {
  guestName: string;
  attendance: 'attending' | 'declined';
  guestCount: number;
  message: string;
}

export interface WishItem {
  id: string;
  guestName: string;
  attendance: 'attending' | 'declined';
  message: string;
  createdAt: string;
  isMock: boolean;
}

export interface WeddingData {
  quote: {
    openingLine: string;
    body: string;
    source: string;
  };
  couple: {
    groom: PersonProfile;
    bride: PersonProfile;
  };
  defaultGuest: GuestPersonalization;
  events: WeddingEventItem[];
  countdownTargetIso: string | null;
  story: StoryChapter[];
  gifts: GiftAccount[];
  gallery: Array<{ id: string; caption: string; assetKey: string }>;
  closingMessage: string;
}

export function validateWeddingData(data: WeddingData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data?.couple?.groom?.fullName || !data?.couple?.bride?.fullName) {
    errors.push('Data nama mempelai wajib diisi.');
  }
  if (!Array.isArray(data?.events) || data.events.length === 0) {
    errors.push('Minimal 1 jadwal acara wajib ada.');
  }
  if (!Array.isArray(data?.story)) {
    errors.push('Daftar Our Story harus berupa array.');
  }
  return { valid: errors.length === 0, errors };
}
