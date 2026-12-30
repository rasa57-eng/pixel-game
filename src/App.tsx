import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { WeddingCanvasStage } from './components/WeddingCanvasStage';
import weddingJson from './data/wedding-data.json';
import { submitRsvp, IS_MOCK_MODE } from './services/rsvpService';
import type { WeddingData, WishItem } from './types/wedding';

const WEDDING = weddingJson as WeddingData;

const ASSET_MAP: Record<string, string> = {
  'story-board': '/assets/environment/story-board.webp',
  'bridge-wooden': '/assets/environment/bridge-wooden.webp',
  'cottage-main': '/assets/environment/cottage-main.webp',
  'glasshouse-main': '/assets/environment/glasshouse-main.webp',
  'tree-blossom': '/assets/vegetation/tree-blossom.webp',
};

export function App() {
  const [opened, setOpened] = useState(false);
  const [showWorld, setShowWorld] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const guestName = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('to') || WEDDING.defaultGuest.displayName).trim().slice(0, 80);
  }, []);

  // RSVP State
  const [rsvpName, setRsvpName] = useState(guestName === 'Tamu Undangan' ? '' : guestName);
  const [attendance, setAttendance] = useState<'attending' | 'declined'>('attending');
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [wishes, setWishes] = useState<WishItem[]>([]);

  // Live countdown when target ISO is configured
  const [countdown, setCountdown] = useState({ d: '--', h: '--', m: '--', s: '--' });
  useEffect(() => {
    if (!WEDDING.countdownTargetIso) return;
    const target = new Date(WEDDING.countdownTargetIso).getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        d: String(Math.floor(diff / 86400000)),
        h: String(Math.floor((diff % 86400000) / 3600000)),
        m: String(Math.floor((diff % 3600000) / 60000)),
        s: String(Math.floor((diff % 60000) / 1000)),
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);
    const res = await submitRsvp({ guestName: rsvpName, attendance, guestCount, message });
    setSubmitting(false);
    if (!res.ok || !res.item) {
      setFormError(res.error ?? 'Gagal mengirim konfirmasi.');
      return;
    }
    setWishes((prev) => [res.item!, ...prev]);
    setMessage('');
    setFormSuccess(
      res.isMock
        ? 'Berhasil dicatat sementara di Mode Simulasi (Mock Mode — belum tersimpan di server).'
        : 'Terima kasih, konfirmasi kehadiran Anda telah tersimpan.'
    );
  };

  const handleCopy = (id: string, value: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <>
      {!opened && (
        <div className="cover" role="dialog" aria-modal="true" aria-labelledby="cover-title">
          <div className="cover-card">
            <img className="cover-art" src="/assets/environment/cottage-main.webp" alt="Ilustrasi Cottage Painted Game World" />
            <p className="cover-eyebrow">The Wedding Of</p>
            <h1 className="cover-names" id="cover-title">
              {WEDDING.couple.groom.nickname} &amp; {WEDDING.couple.bride.nickname}
            </h1>
            <div className="cover-guest">
              <small>{WEDDING.defaultGuest.greetingPrefix}</small>
              <strong>{guestName}</strong>
            </div>
            <button type="button" className="btn-primary" onClick={() => setOpened(true)}>
              ✉ Buka Undangan
            </button>
          </div>
        </div>
      )}

      {showWorld && (
        <WeddingCanvasStage guestName={guestName} onNavigateSection={scrollToSection} />
      )}

      <div className="stage-toggle-bar">
        <span>Tap tanah di canvas untuk jalan · Seluruh teks tetap terbaca tanpa animasi.</span>
        <button type="button" className="mini-btn" onClick={() => setShowWorld((v) => !v)}>
          {showWorld ? 'Sembunyikan Dunia' : 'Tampilkan Dunia'}
        </button>
      </div>

      <main className="container">
        <section className="card" id="sec-quote">
          <img className="divider-img" src="/assets/environment/ui-parchment-divider.webp" alt="" aria-hidden="true" />
          <div className="quote-box">
            <strong>{WEDDING.quote.openingLine}</strong>
            <p>{WEDDING.quote.body}</p>
            <small>{WEDDING.quote.source}</small>
          </div>
        </section>

        <section className="card" id="sec-couple">
          <p className="sec-eyebrow">Profil Mempelai</p>
          <h2 className="sec-title">Pasangan Bahagia</h2>
          <div className="grid-2">
            <article className="profile-box">
              <img className="profile-avatar" src="/assets/characters/man-melayu-idle.webp" alt="Ilustrasi Mempelai Pria" />
              <h3>{WEDDING.couple.groom.fullName}</h3>
              <p>{WEDDING.couple.groom.parents}</p>
              <p>{WEDDING.couple.groom.bio}</p>
            </article>
            <article className="profile-box">
              <img className="profile-avatar" src="/assets/characters/woman-melayu-idle.webp" alt="Ilustrasi Mempelai Wanita" />
              <h3>{WEDDING.couple.bride.fullName}</h3>
              <p>{WEDDING.couple.bride.parents}</p>
              <p>{WEDDING.couple.bride.bio}</p>
            </article>
          </div>
        </section>

        <section className="card" id="sec-story">
          <p className="sec-eyebrow">Perjalanan Kami</p>
          <h2 className="sec-title">Our Story</h2>
          <div className="story-list">
            {WEDDING.story.map((ch) => (
              <article key={ch.id} className="story-item">
                <img src={ASSET_MAP[ch.assetHint ?? 'story-board'] ?? '/assets/environment/story-board.webp'} alt={ch.title} />
                <div>
                  <small>{ch.period}</small>
                  <h4>{ch.title}</h4>
                  <p>{ch.narrative}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="card" id="sec-event">
          <p className="sec-eyebrow">Save The Date</p>
          <h2 className="sec-title">Jadwal &amp; Lokasi Acara</h2>
          <div className="grid-2">
            {WEDDING.events.map((ev) => (
              <article key={ev.id} className="event-box">
                <h3>{ev.title}</h3>
                <p><strong>{ev.dateLabel}</strong></p>
                <p>{ev.timeLabel} ({ev.timezone})</p>
                <p><strong>{ev.venueName}</strong><br />{ev.address}</p>
                {ev.notes && <p><em>{ev.notes}</em></p>}
                <a className="btn-secondary" href={ev.mapsUrl} target="_blank" rel="noopener noreferrer">
                  📍 Buka Google Maps
                </a>
              </article>
            ))}
          </div>

          <div className="countdown-grid" aria-label="Hitung mundur menuju acara">
            <div className="cd-cell"><strong>{countdown.d}</strong><small>Hari</small></div>
            <div className="cd-cell"><strong>{countdown.h}</strong><small>Jam</small></div>
            <div className="cd-cell"><strong>{countdown.m}</strong><small>Menit</small></div>
            <div className="cd-cell"><strong>{countdown.s}</strong><small>Detik</small></div>
          </div>
          {!WEDDING.countdownTargetIso && (
            <p className="muted-note">Isi field countdownTargetIso pada src/data/wedding-data.json untuk mengaktifkan hitung mundur.</p>
          )}
        </section>

        <section className="card" id="sec-rsvp">
          <p className="sec-eyebrow">Konfirmasi Kehadiran</p>
          <h2 className="sec-title">RSVP &amp; Ucapan Doa</h2>
          {IS_MOCK_MODE && (
            <div className="notice-mock">
              <strong>Mode Simulasi (Mock Service):</strong> Backend/Supabase belum terhubung. Data hanya tersimpan sementara di memori halaman ini.
            </div>
          )}
          <form className="rsvp-form" onSubmit={handleRsvpSubmit} noValidate>
            <div className="field">
              <label htmlFor="f-name">Nama Tamu</label>
              <input id="f-name" type="text" required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder="Masukkan nama Anda" />
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="f-status">Status Kehadiran</label>
                <select id="f-status" value={attendance} onChange={(e) => setAttendance(e.target.value as 'attending' | 'declined')}>
                  <option value="attending">Hadir</option>
                  <option value="declined">Tidak Dapat Hadir</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-count">Jumlah Tamu</label>
                <input id="f-count" type="number" min={1} max={5} disabled={attendance === 'declined'} value={guestCount} onChange={(e) => setGuestCount(parseInt(e.target.value, 10) || 1)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-msg">Ucapan &amp; Doa (Opsional)</label>
              <textarea id="f-msg" maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tulis doa atau ucapan hangat..." />
            </div>
            {formError && <div className="form-msg err" role="alert">{formError}</div>}
            {formSuccess && <div className="form-msg ok" role="status">{formSuccess}</div>}
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Mengirim...' : 'Kirim Konfirmasi (Mock)'}
            </button>
          </form>

          {wishes.length > 0 && (
            <div className="wish-list">
              {wishes.map((w) => (
                <article key={w.id} className="wish-item">
                  <strong>{w.guestName}</strong>
                  <span className={w.attendance === 'attending' ? 'wish-badge' : 'wish-badge no'}>
                    {w.attendance === 'attending' ? 'Hadir' : 'Tidak Hadir'}
                  </span>
                  <p>{w.message || '—'}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="card" id="sec-gallery">
          <p className="sec-eyebrow">Galeri Visual</p>
          <h2 className="sec-title">Pratinjau Ilustrasi</h2>
          <div className="gallery-grid">
            {WEDDING.gallery.map((g) => (
              <div key={g.id} className="gal-card">
                <img src={ASSET_MAP[g.assetKey] ?? '/assets/environment/cottage-main.webp'} alt={g.caption} />
                <small>{g.caption}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="card" id="sec-gift">
          <p className="sec-eyebrow">Tanda Kasih</p>
          <h2 className="sec-title">Digital Gift</h2>
          <div className="grid-2">
            {WEDDING.gifts.map((g) => (
              <div key={g.id} className="gift-box">
                <strong>{g.provider}</strong>
                <p>{g.accountName}</p>
                <div className="acct-num">{g.accountNumber}</div>
                <button type="button" className="btn-secondary" onClick={() => handleCopy(g.id, g.accountNumber)}>
                  {copiedId === g.id ? 'Disalin!' : 'Salin Nomor'}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card closing-card" id="sec-closing">
          <p className="sec-eyebrow">Penutup</p>
          <h2 className="sec-title">Terima Kasih</h2>
          <p>{WEDDING.closingMessage}</p>
          <strong>{WEDDING.couple.groom.nickname} &amp; {WEDDING.couple.bride.nickname}</strong>
        </section>
      </main>

      <nav className="bottom-nav" aria-label="Navigasi Undangan">
        <a href="#sec-couple">Mempelai</a>
        <a href="#sec-story">Cerita</a>
        <a href="#sec-event">Acara</a>
        <a href="#sec-rsvp">RSVP</a>
        <a href="#sec-gift">Hadiah</a>
      </nav>
    </>
  );
}

export default App;
