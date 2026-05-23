// Shared: icons, data, primitives for the Athenæum prototype.

// ─────────────────────────────────────────────────────────────
// Icons — single-color stroke icons, 20×20 viewBox. Use color="currentColor"
// ─────────────────────────────────────────────────────────────
const Ico = {
  search: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><circle cx="9" cy="9" r="6"/><path d="m13.5 13.5 3.5 3.5"/></svg>,
  book: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" {...p}><path d="M4 4.5C4 4 4.4 3.5 5 3.5h4.5v13H5C4.4 16.5 4 16 4 15.5v-11Z"/><path d="M16 4.5c0-.5-.4-1-1-1h-4.5v13H15c.6 0 1-.5 1-1v-11Z"/></svg>,
  bookmark: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" {...p}><path d="M5 3h10v14l-5-3.5L5 17V3Z"/></svg>,
  bookmarkFill: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" {...p}><path d="M5 3h10v14l-5-3.5L5 17V3Z"/></svg>,
  user: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><circle cx="10" cy="7" r="3"/><path d="M4 17c0-3 2.7-5 6-5s6 2 6 5"/></svg>,
  clock: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 2"/></svg>,
  calendar: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><rect x="3" y="4" width="14" height="13" rx="1.5"/><path d="M3 8h14M7 3v3M13 3v3"/></svg>,
  coins: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" {...p}><ellipse cx="7" cy="7" rx="4" ry="2"/><path d="M3 7v3c0 1.1 1.8 2 4 2s4-.9 4-2V7"/><ellipse cx="13" cy="13" rx="4" ry="2"/><path d="M9 13v3c0 1.1 1.8 2 4 2s4-.9 4-2v-3"/></svg>,
  chart: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><path d="M3 17h14"/><rect x="5" y="10" width="2.5" height="6"/><rect x="9" y="6" width="2.5" height="10"/><rect x="13" y="12" width="2.5" height="4"/></svg>,
  sparkle: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" {...p}><path d="M10 2.5c.4 2.6 1.9 4.1 4.5 4.5-2.6.4-4.1 1.9-4.5 4.5-.4-2.6-1.9-4.1-4.5-4.5C8.1 6.6 9.6 5.1 10 2.5Z"/><path d="M15.5 12c.2 1.3.9 2 2.2 2.2-1.3.2-2 .9-2.2 2.2-.2-1.3-.9-2-2.2-2.2 1.3-.2 2-.9 2.2-2.2Z"/></svg>,
  send: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" {...p}><path d="M3 10 17 4l-4 13-3-6-7-1Z"/></svg>,
  menu: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><path d="M4 6h12M4 10h12M4 14h12"/></svg>,
  close: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><path d="M5 5l10 10M15 5L5 15"/></svg>,
  plus: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...p}><path d="M10 4v12M4 10h12"/></svg>,
  check: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" {...p}><path d="m4 10 4 4 8-9"/></svg>,
  arrow: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 10h10m-4-4 4 4-4 4"/></svg>,
  arrowDown: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 8l4 4 4-4"/></svg>,
  filter: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><path d="M3 5h14M5.5 10h9M8 15h4"/></svg>,
  scan: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 7V5a2 2 0 0 1 2-2h2M17 7V5a2 2 0 0 0-2-2h-2M3 13v2a2 2 0 0 0 2 2h2M17 13v2a2 2 0 0 1-2 2h-2"/><path d="M3 10h14"/></svg>,
  warn: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M10 3 2 17h16L10 3Z"/><path d="M10 8v4M10 14.5v.1"/></svg>,
  home: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" {...p}><path d="m3 9 7-6 7 6v8a1 1 0 0 1-1 1h-3v-6H7v6H4a1 1 0 0 1-1-1V9Z"/></svg>,
  shelf: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" {...p}><rect x="3" y="4" width="3" height="12"/><rect x="7.5" y="4" width="3" height="12"/><rect x="12" y="6" width="5" height="10"/></svg>,
  inbox: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" {...p}><path d="M3 11v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M3 11l3-7h8l3 7M3 11h4l1 2h4l1-2h4"/></svg>,
  queue: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><circle cx="5" cy="5" r="2"/><circle cx="5" cy="10" r="2"/><circle cx="5" cy="15" r="2"/><path d="M10 5h7M10 10h7M10 15h7"/></svg>,
  settings: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><circle cx="10" cy="10" r="2.5"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.5 4.5l1.4 1.4M14.1 14.1l1.4 1.4M4.5 15.5l1.4-1.4M14.1 5.9l1.4-1.4"/></svg>,
  bell: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" {...p}><path d="M5 14V9a5 5 0 0 1 10 0v5l1.5 2h-13L5 14Z"/><path d="M8.5 17a1.5 1.5 0 0 0 3 0"/></svg>,
  star: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" {...p}><path d="m10 2 2.4 5 5.6.8-4 3.9.9 5.6L10 14.7 5.1 17.3l1-5.6L2 7.8 7.6 7 10 2Z"/></svg>,
  dot: (p) => <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" {...p}><circle cx="10" cy="10" r="3"/></svg>,
};

// ─────────────────────────────────────────────────────────────
// Library catalog — 12 books with placeholder cover art (SVG)
// Cover art = colored gradients + typography. No real images.
// ─────────────────────────────────────────────────────────────
const BOOKS = [
  { id: 'b01', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', year: 2017, category: 'Engineering', isbn: '978-1449373320', copies: 3, available: 1, rating: 4.7, palette: ['#1F2A24','#C97A3C','#F2E4D0'], pages: 614, summary: 'The big ideas behind reliable, scalable, and maintainable systems — distilled.' },
  { id: 'b02', title: 'Clean Code', author: 'Robert C. Martin', year: 2008, category: 'Engineering', isbn: '978-0132350884', copies: 4, available: 0, rating: 4.3, palette: ['#0E1F1F','#D9CFB3','#5C7D77'], pages: 464, summary: 'A handbook of agile software craftsmanship — the long-running classroom standard.' },
  { id: 'b03', title: 'The Pragmatic Programmer', author: 'David Thomas & Andrew Hunt', year: 2019, category: 'Engineering', isbn: '978-0135957059', copies: 2, available: 2, rating: 4.6, palette: ['#3B2A1F','#E2B158','#F4E2C0'], pages: 352, summary: 'From journeyman to master — twentieth-anniversary edition.' },
  { id: 'b04', title: 'Refactoring', author: 'Martin Fowler', year: 2018, category: 'Engineering', isbn: '978-0134757599', copies: 2, available: 1, rating: 4.5, palette: ['#243B53','#D4A06C','#F5E9D8'], pages: 448, summary: 'Improving the design of existing code, second edition.' },
  { id: 'b05', title: 'Sapiens', author: 'Yuval Noah Harari', year: 2014, category: 'History', isbn: '978-0062316097', copies: 5, available: 2, rating: 4.5, palette: ['#5C2018','#E8D9B6','#1A1109'], pages: 464, summary: 'A brief history of humankind.' },
  { id: 'b06', title: 'Educated', author: 'Tara Westover', year: 2018, category: 'Memoir', isbn: '978-0399590504', copies: 3, available: 0, rating: 4.6, palette: ['#1B2B3A','#C7B594','#E8DCC0'], pages: 334, summary: 'A memoir about family, mountains, and the transformative power of education.' },
  { id: 'b07', title: 'Project Hail Mary', author: 'Andy Weir', year: 2021, category: 'Sci-Fi', isbn: '978-0593135204', copies: 4, available: 1, rating: 4.8, palette: ['#0B1F3A','#F6D050','#E8E1C9'], pages: 476, summary: 'A lone astronaut. A last-chance mission. An unlikely friendship.' },
  { id: 'b08', title: 'Tomorrow, and Tomorrow, and Tomorrow', author: 'Gabrielle Zevin', year: 2022, category: 'Fiction', isbn: '978-0593321201', copies: 3, available: 2, rating: 4.4, palette: ['#0B2C4A','#E8B649','#F1E5C9'], pages: 416, summary: 'Two friends, often in love, never lovers, who build worlds together.' },
  { id: 'b09', title: 'Klara and the Sun', author: 'Kazuo Ishiguro', year: 2021, category: 'Fiction', isbn: '978-0593318171', copies: 2, available: 1, rating: 4.1, palette: ['#E8B649','#1F2A24','#F4E6C2'], pages: 320, summary: 'From the Nobel laureate, a story told by an Artificial Friend.' },
  { id: 'b10', title: 'Pachinko', author: 'Min Jin Lee', year: 2017, category: 'Fiction', isbn: '978-1455563937', copies: 3, available: 3, rating: 4.5, palette: ['#3A1018','#D9A85C','#F2DCC0'], pages: 496, summary: 'Four generations of a Korean family in twentieth-century Japan.' },
  { id: 'b11', title: 'The Goldfinch', author: 'Donna Tartt', year: 2013, category: 'Fiction', isbn: '978-0316055437', copies: 2, available: 0, rating: 4.0, palette: ['#1A2618','#E2B158','#EFE3C0'], pages: 784, summary: 'A young boy in New York, a small painting, a stolen life.' },
  { id: 'b12', title: 'A Brief History of Time', author: 'Stephen Hawking', year: 1988, category: 'Science', isbn: '978-0553380163', copies: 2, available: 1, rating: 4.6, palette: ['#0A0F1F','#5572B5','#E8DCC0'], pages: 256, summary: 'From the Big Bang to black holes — a layperson\'s guide to the cosmos.' },
];

// Cover art component — colored gradient panel with title typography
function Cover({ book, w = 120, h = 180, style = {} }) {
  const [bg, accent, text] = book.palette;
  return (
    <div style={{
      width: w, height: h, position: 'relative', overflow: 'hidden',
      borderRadius: 3,
      background: `linear-gradient(155deg, ${bg} 0%, ${bg} 65%, ${accent} 65%, ${accent} 100%)`,
      boxShadow: '0 1px 0 rgba(0,0,0,.1), 0 8px 18px -8px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.06)',
      color: text,
      flex: '0 0 auto',
      ...style,
    }}>
      {/* spine line */}
      <div style={{ position: 'absolute', left: 4, top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,.18)' }}/>
      {/* title text */}
      <div style={{
        position: 'absolute', inset: 0,
        padding: `${h * 0.08}px ${h * 0.05}px`,
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      }}>
        <div style={{
          fontFamily: 'DM Serif Display, serif',
          fontSize: Math.max(11, h * 0.115),
          lineHeight: 1.0,
          letterSpacing: '-0.01em',
          fontStyle: book.id.charCodeAt(2) % 2 ? 'normal' : 'italic',
        }}>{book.title}</div>
        <div style={{
          fontSize: Math.max(7, h * 0.043),
          textTransform: 'uppercase', letterSpacing: '0.16em',
          opacity: 0.85,
        }}>{book.author.split('&')[0].trim()}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Members & current state
// ─────────────────────────────────────────────────────────────
const MEMBERS = [
  { id: 'm01', name: 'Eleanor Vance', email: 'eleanor.v@athen.lib', card: 'AC-04821', joined: '2021-03-14', avatar: '#5C2018', initials: 'EV' },
  { id: 'm02', name: 'Marcus Chen', email: 'marcus.c@athen.lib', card: 'AC-09112', joined: '2019-08-02', avatar: '#1F2A24', initials: 'MC' },
  { id: 'm03', name: 'Priya Sharma', email: 'priya.s@athen.lib', card: 'AC-12047', joined: '2023-01-20', avatar: '#2D4A3E', initials: 'PS' },
  { id: 'm04', name: 'Diego Romero', email: 'diego.r@athen.lib', card: 'AC-08203', joined: '2020-11-09', avatar: '#3B2A1F', initials: 'DR' },
  { id: 'm05', name: 'Saoirse Walsh', email: 'saoirse.w@athen.lib', card: 'AC-13909', joined: '2024-06-30', avatar: '#5B3A4D', initials: 'SW' },
  { id: 'm06', name: 'Aisha Bello', email: 'aisha.b@athen.lib', card: 'AC-12109', joined: '2023-04-04', avatar: '#3F2A1E', initials: 'AB' },
  { id: 'm07', name: 'Noah Lindqvist', email: 'noah.l@athen.lib', card: 'AC-03287', joined: '2018-07-19', avatar: '#2C3742', initials: 'NL' },
  { id: 'm08', name: 'Sofia Martín', email: 'sofia.m@athen.lib', card: 'AC-13822', joined: '2024-01-11', avatar: '#6B2A2A', initials: 'SM' },
  { id: 'm09', name: 'Kenji Watanabe', email: 'kenji.w@athen.lib', card: 'AC-15004', joined: '2022-09-12', avatar: '#1F2A24', initials: 'KW' },
  { id: 'm10', name: 'Lila Okafor', email: 'lila.o@athen.lib', card: 'AC-15990', joined: '2024-11-02', avatar: '#4A2A57', initials: 'LO' },
];

// "You" — the signed-in member for the member portal
const ME = MEMBERS[0];

// Current borrows (active records) for "me"
// renewCount = how many times the loan has already been renewed
// hasQueuedReservation = true if another member is queued for this book → blocks renew
const MY_BORROWS = [
  { id: 'br01', bookId: 'b02', borrowedAt: '2026-05-04', dueDate: '2026-05-18', status: 'Borrowed', renewCount: 0, hasQueuedReservation: false },
  { id: 'br02', bookId: 'b07', borrowedAt: '2026-04-28', dueDate: '2026-05-12', status: 'Overdue',  renewCount: 1, hasQueuedReservation: false },
  { id: 'br03', bookId: 'b09', borrowedAt: '2026-05-10', dueDate: '2026-05-24', status: 'Borrowed', renewCount: 2, hasQueuedReservation: false },
];

const MY_RESERVATIONS = [
  { id: 'rs01', bookId: 'b06', queueNumber: 1, status: 'ReadyForPickup', reservedAt: '2026-05-09', pickupExpiresAt: '2026-05-16' },
  { id: 'rs02', bookId: 'b11', queueNumber: 3, status: 'Waiting', reservedAt: '2026-05-12' },
];

// Pending borrow requests — "Borrow now" lifecycle (Available → PendingBorrow → Borrowed).
// Created when a member self-requests an available copy; expires in N hours if not picked up.
const MY_PENDING_BORROWS = [
  { id: 'pb01', bookId: 'b14', requestedAt: '2026-05-15 13:08', expiresAt: '2026-05-16 13:08', barcode: 'AB-72104', branch: 'Central Branch', shelf: 'Hold shelf C-04' },
];

// Cross-member pending borrows for the librarian's pickup-approval queue.
const PENDING_BORROWS = [
  // Critical — <2 hours left
  { id: 'pb04', memberId: 'm02', bookId: 'b04', requestedAt: '2026-05-14 16:12', expiresAt: '2026-05-15 16:12', barcode: 'AB-88102', shelf: 'C-07', hoursLeft: 2,  urgent: true },
  { id: 'pb05', memberId: 'm04', bookId: 'b10', requestedAt: '2026-05-14 17:00', expiresAt: '2026-05-15 17:00', barcode: 'AB-55021', shelf: 'C-08', hoursLeft: 3,  urgent: true },
  // Urgent — <6 hours
  { id: 'pb03', memberId: 'm05', bookId: 'b02', requestedAt: '2026-05-14 18:55', expiresAt: '2026-05-15 18:55', barcode: 'AB-12042', shelf: 'C-06', hoursLeft: 4,  urgent: true },
  { id: 'pb06', memberId: 'm03', bookId: 'b07', requestedAt: '2026-05-14 19:30', expiresAt: '2026-05-15 19:30', barcode: 'AB-30119', shelf: 'C-09', hoursLeft: 5,  urgent: true },
  // Today — <24 hours
  { id: 'pb07', memberId: 'm01', bookId: 'b13', requestedAt: '2026-05-15 02:14', expiresAt: '2026-05-16 02:14', barcode: 'AB-90814', shelf: 'C-10', hoursLeft: 12 },
  { id: 'pb08', memberId: 'm06', bookId: 'b05', requestedAt: '2026-05-15 04:32', expiresAt: '2026-05-16 04:32', barcode: 'AB-44211', shelf: 'C-11', hoursLeft: 14 },
  { id: 'pb09', memberId: 'm07', bookId: 'b08', requestedAt: '2026-05-15 07:04', expiresAt: '2026-05-16 07:04', barcode: 'AB-19223', shelf: 'C-12', hoursLeft: 17 },
  { id: 'pb02', memberId: 'm03', bookId: 'b09', requestedAt: '2026-05-15 10:42', expiresAt: '2026-05-16 10:42', barcode: 'AB-31108', shelf: 'C-05', hoursLeft: 20 },
  { id: 'pb10', memberId: 'm08', bookId: 'b11', requestedAt: '2026-05-15 11:18', expiresAt: '2026-05-16 11:18', barcode: 'AB-44521', shelf: 'C-13', hoursLeft: 21 },
  { id: 'pb01', memberId: 'm01', bookId: 'b14', requestedAt: '2026-05-15 13:08', expiresAt: '2026-05-16 13:08', barcode: 'AB-72104', shelf: 'C-04', hoursLeft: 23 },
  // Tomorrow — <48 hours
  { id: 'pb11', memberId: 'm09', bookId: 'b03', requestedAt: '2026-05-15 14:00', expiresAt: '2026-05-17 14:00', barcode: 'AB-29104', shelf: 'C-14', hoursLeft: 27 },
  { id: 'pb12', memberId: 'm02', bookId: 'b06', requestedAt: '2026-05-15 15:22', expiresAt: '2026-05-17 15:22', barcode: 'AB-66032', shelf: 'C-15', hoursLeft: 32 },
  { id: 'pb13', memberId: 'm10', bookId: 'b12', requestedAt: '2026-05-15 17:08', expiresAt: '2026-05-17 17:08', barcode: 'AB-77904', shelf: 'C-16', hoursLeft: 39 },
  { id: 'pb14', memberId: 'm04', bookId: 'b01', requestedAt: '2026-05-15 18:42', expiresAt: '2026-05-17 18:42', barcode: 'AB-14002', shelf: 'C-17', hoursLeft: 44 },
];

// Reject reasons — librarian picks one when a pending borrow cannot be approved.
// Each reason is also surfaced to the member as a notification body line.
const REJECT_REASONS = [
  { id: 'missing',     label: 'Book missing from shelf',     icon: 'search',  member: 'We couldn’t locate the copy reserved for you. The catalog has been flagged.' },
  { id: 'damaged',     label: 'Book damaged before pickup',  icon: 'warn',    member: 'The reserved copy was damaged. The catalog is searching for another available copy.' },
  { id: 'wrong_member', label: 'Wrong member arrived',        icon: 'queue',  member: 'Pickup must be completed by the requesting member with a valid library card.' },
  { id: 'unpaid_fine', label: 'Unpaid fine exists',          icon: 'coins',   member: 'Outstanding fines block new borrows. Settle your balance to lift the hold.' },
  { id: 'over_limit',  label: 'Borrow limit exceeded',       icon: 'queue',   member: 'You’ve reached the maximum number of active borrows. Return a book to free up a slot.' },
  { id: 'inactive',    label: 'Account inactive',            icon: 'warn',    member: 'Your account is currently inactive. Visit the desk to reactivate.' },
  { id: 'barcode',     label: 'Barcode mismatch',            icon: 'scan',    member: 'The barcode on the reserved copy did not match the request. Staff will retry with a verified copy.' },
];

const MY_FINES = [
  { id: 'f01', borrowId: 'br07', amount: 4.00, status: 'Unpaid', reason: 'Overdue · "The Goldfinch" · 4 days' },
  { id: 'f02', borrowId: 'br03', amount: 12.50, status: 'Paid', reason: 'Damaged spine · "Educated"', paidAt: '2026-03-21' },
];

// History
const MY_HISTORY = [
  { bookId: 'b08', returnedAt: '2026-04-30', daysHeld: 9 },
  { bookId: 'b10', returnedAt: '2026-04-12', daysHeld: 11 },
  { bookId: 'b12', returnedAt: '2026-03-21', daysHeld: 14 },
  { bookId: 'b05', returnedAt: '2026-02-28', daysHeld: 7 },
];

// Today (for the demo)
const TODAY = new Date('2026-05-15');

// Helper to format "in X days" / "X days overdue"
function daysFromToday(dateStr) {
  const d = new Date(dateStr);
  const diff = Math.round((d - TODAY) / (1000 * 60 * 60 * 24));
  return diff;
}
function dueLabel(dateStr) {
  const d = daysFromToday(dateStr);
  if (d < 0) return { text: `${-d}d overdue`, tone: 'overdue' };
  if (d === 0) return { text: 'Due today', tone: 'warn' };
  if (d <= 3) return { text: `Due in ${d}d`, tone: 'warn' };
  return { text: `Due in ${d}d`, tone: 'ok' };
}

// ─────────────────────────────────────────────────────────────
// Reservation queues (librarian view) — book → ordered members
// ─────────────────────────────────────────────────────────────
const QUEUES = [
  { bookId: 'b02', queue: [ {memberId:'m02', since:'2026-05-08'}, {memberId:'m03', since:'2026-05-10'}, {memberId:'m05', since:'2026-05-13'} ] },
  { bookId: 'b06', queue: [ {memberId:'m01', since:'2026-05-09', status:'ReadyForPickup'}, {memberId:'m04', since:'2026-05-11'} ] },
  { bookId: 'b11', queue: [ {memberId:'m04', since:'2026-05-04'}, {memberId:'m02', since:'2026-05-09'}, {memberId:'m01', since:'2026-05-12'} ] },
];

// Overdue records (librarian view)
const OVERDUE = [
  { memberId:'m02', bookId:'b07', dueDate:'2026-05-09', days: 6, fine: 6 },
  { memberId:'m04', bookId:'b04', dueDate:'2026-05-12', days: 3, fine: 3 },
  { memberId:'m05', bookId:'b02', dueDate:'2026-05-13', days: 2, fine: 2 },
  { memberId:'m03', bookId:'b11', dueDate:'2026-05-01', days: 14, fine: 14 },
];

// Borrow trend (last 12 weeks) — counts
const BORROW_TREND = [42, 38, 51, 49, 55, 62, 58, 71, 68, 74, 81, 77];
const RETURN_TREND = [40, 44, 45, 52, 48, 60, 64, 65, 71, 70, 78, 75];

// Categories breakdown
const CATEGORY_MIX = [
  { name: 'Fiction', count: 412, color: '#B23A2E' },
  { name: 'Engineering', count: 318, color: '#2D4A3E' },
  { name: 'History', count: 184, color: '#C97A3C' },
  { name: 'Memoir', count: 142, color: '#5B3A4D' },
  { name: 'Science', count: 209, color: '#4A6741' },
  { name: 'Other', count: 96, color: '#847E73' },
];

// AI suggested prompts
const AI_SUGGESTIONS_MEMBER = [
  'What books on systems engineering are available?',
  'Recommend something like Project Hail Mary',
  'How much do I owe in fines?',
  'When is my next book due?',
];
const AI_SUGGESTIONS_LIBRARIAN = [
  'Summarize today\'s overdue books',
  'Which members have unpaid fines?',
  'What\'s our most-borrowed title this month?',
  'Draft a polite overdue reminder for Marcus',
];

// ─────────────────────────────────────────────────────────────
// Small primitives
// ─────────────────────────────────────────────────────────────
function Pill({ tone = 'neutral', children, dot = true }) {
  const tones = {
    available: { bg: 'var(--moss-tint)', fg: 'var(--moss)', dot: 'var(--moss)' },
    borrowed:  { bg: 'var(--amber-tint)', fg: 'var(--amber)', dot: 'var(--amber)' },
    overdue:   { bg: 'var(--stamp-tint)', fg: 'var(--stamp)', dot: 'var(--stamp)' },
    reserved:  { bg: 'var(--plum-tint)', fg: 'var(--plum)', dot: 'var(--plum)' },
    ready:     { bg: 'var(--forest-tint)', fg: 'var(--forest)', dot: 'var(--forest)' },
    waiting:   { bg: 'var(--inset)', fg: 'var(--ink-2)', dot: 'var(--ink-3)' },
    neutral:   { bg: 'var(--inset)', fg: 'var(--ink-2)', dot: 'var(--ink-3)' },
    paid:      { bg: 'var(--moss-tint)', fg: 'var(--moss)', dot: 'var(--moss)' },
    unpaid:    { bg: 'var(--stamp-tint)', fg: 'var(--stamp)', dot: 'var(--stamp)' },
    warn:      { bg: 'var(--amber-tint)', fg: 'var(--amber)', dot: 'var(--amber)' },
    ok:        { bg: 'var(--moss-tint)', fg: 'var(--moss)', dot: 'var(--moss)' },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <span className="pill" style={{ background: t.bg, color: t.fg }}>
      {dot && <span className="pill-dot" style={{ background: t.dot }}/>}
      {children}
    </span>
  );
}

function Avatar({ member, size = 32 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: member.avatar, color: '#FBF8F1',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.4, fontWeight: 500, letterSpacing: '0.02em',
      fontFamily: 'var(--sans)', flex: '0 0 auto',
    }}>{member.initials}</div>
  );
}

// Stamp — for hero/loose decoration
function Stamp({ children = 'ATHENÆUM', angle = -8, color = 'var(--stamp)', size = 14 }) {
  return (
    <div style={{
      display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
      padding: '6px 14px', border: `2px solid ${color}`, borderRadius: 4,
      color, transform: `rotate(${angle}deg)`,
      fontFamily: 'var(--sans)', fontWeight: 600, fontSize: size,
      letterSpacing: '0.18em', textTransform: 'uppercase',
      background: 'transparent', userSelect: 'none',
    }}>{children}</div>
  );
}

// ─────────────────────────────────────────────────────────────
// Tiny SVG line chart
// ─────────────────────────────────────────────────────────────
function LineChart({ data, w = 320, h = 80, color = 'var(--stamp)', fill = true }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const pad = 4;
  const dx = (w - pad * 2) / (data.length - 1);
  const pts = data.map((v, i) => [pad + i * dx, h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2)]);
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${path} L${pts[pts.length-1][0]} ${h} L${pts[0][0]} ${h}Z`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      {fill && <path d={area} fill={color} opacity={0.10}/>}
      <path d={path} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"/>
      {pts.map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r={i === pts.length-1 ? 3 : 0} fill={color}/>
      ))}
    </svg>
  );
}

// Mini sparkline
function Spark({ data, w = 80, h = 24, color = 'currentColor' }) {
  return <LineChart data={data} w={w} h={h} color={color} fill={false}/>;
}

// ─────────────────────────────────────────────────────────────
// Look up helpers
// ─────────────────────────────────────────────────────────────
const BookOf = (id) => BOOKS.find(b => b.id === id);
const MemberOf = (id) => MEMBERS.find(m => m.id === id);

// Export everything to window
Object.assign(window, {
  Ico, BOOKS, Cover, MEMBERS, ME, MY_BORROWS, MY_RESERVATIONS, MY_FINES, MY_HISTORY,
  TODAY, daysFromToday, dueLabel,
  QUEUES, OVERDUE, BORROW_TREND, RETURN_TREND, CATEGORY_MIX,
  MY_PENDING_BORROWS, PENDING_BORROWS, REJECT_REASONS,
  AI_SUGGESTIONS_MEMBER, AI_SUGGESTIONS_LIBRARIAN,
  Pill, Avatar, Stamp, LineChart, Spark, BookOf, MemberOf,
});
