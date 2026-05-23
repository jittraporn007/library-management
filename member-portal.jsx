// Member Portal — desktop interactive prototype
// Sections: Browse, Book Detail, My Shelf, Fines, History. Plus an AI side panel.

function MemberPortal({ width = 1440, height = 980 }) {
  const [view, setView] = React.useState('browse'); // browse | book | shelf | fines | history
  const [selectedBookId, setSelectedBookId] = React.useState('b07');
  const [query, setQuery] = React.useState('');const [category, setCategory] = React.useState('All');
  const [aiOpen, setAiOpen] = React.useState(false);
  const [reserved, setReserved] = React.useState(new Set(['b06', 'b11']));
  const [borrowed, setBorrowed] = React.useState(new Set(MY_BORROWS.map((b) => b.bookId)));
  const [pending, setPending] = React.useState(new Set(MY_PENDING_BORROWS.map((p) => p.bookId)));
  const [navCollapsed, setNavCollapsed] = React.useState(false);
  const [notifs, setNotifs] = React.useState(NOTIFS);

  const openBook = (id) => {setSelectedBookId(id);setView('book');};

  const filtered = BOOKS.filter((b) => {
    if (category !== 'All' && b.category !== category) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    }
    return true;
  });

  // Layout: top bar / left nav / main / right ai panel
  return (
    <div className="athenaeum paper-texture" style={{
      width, height, overflow: 'hidden', display: 'flex', flexDirection: 'column',
      background: 'var(--paper)',
      position: 'relative'
    }}>
      <TopBar query={query} setQuery={setQuery} view={view} setView={setView}
      aiOpen={aiOpen} setAiOpen={setAiOpen} openBook={openBook}
      notifs={notifs} setNotifs={setNotifs}
      pendingCount={pending.size} />
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <SideNav view={view} setView={setView} collapsed={navCollapsed} setCollapsed={setNavCollapsed} />
        <main className="athenaeum-scroll" style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
          <AnimatedView viewKey={view === 'book' ? 'book:' + selectedBookId : view}>
            {view === 'browse' &&
            <BrowseView
              books={filtered} query={query} category={category} setCategory={setCategory}
              openBook={openBook} reserved={reserved} />

            }
            {view === 'book' &&
            <BookDetailView
              book={BookOf(selectedBookId)}
              onBack={() => setView('browse')}
              reserved={reserved} setReserved={setReserved}
              borrowed={borrowed} setBorrowed={setBorrowed}
              pending={pending} setPending={setPending} />

            }
            {view === 'shelf' && <ShelfView openBook={openBook} />}
            {view === 'fines' && <FinesView />}
            {view === 'history' && <HistoryView openBook={openBook} />}
            {view === 'notifications' && <NotificationsView notifs={notifs} setNotifs={setNotifs} openBook={openBook} onBack={() => setView('browse')} />}
          </AnimatedView>
        </main>
      </div>
      <AIPanel open={aiOpen} setOpen={setAiOpen} context="member" />
    </div>);

}

// ─────────────────────────────────────────────────────────────
// Top bar
// ─────────────────────────────────────────────────────────────
function TopBar({ query, setQuery, view, setView, aiOpen, setAiOpen, openBook, notifs, setNotifs }) {
  const [notifOpen, setNotifOpen] = React.useState(false);
  const bellRef = React.useRef(null);

  // Click outside to close
  React.useEffect(() => {
    if (!notifOpen) return;
    const onDown = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [notifOpen]);

  return (
    <header style={{
      height: 64, display: 'flex', alignItems: 'center', gap: 24,
      padding: '0 24px',
      borderBottom: '1px solid var(--line)',
      background: 'var(--surface)',
      position: 'relative', zIndex: 30
    }}>
      <button onClick={() => setView('browse')} style={{
        background: 'none', border: 0, padding: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'baseline', gap: 10
      }}>
        <span className="wordmark" style={{ fontSize: 26, color: 'var(--ink)' }}>Athenæum</span>
        <span className="eyebrow" style={{ color: 'var(--ink-3)' }}>est. 1897</span>
      </button>

      {/* Search */}
      <div style={{
        flex: 1, maxWidth: 580, position: 'relative',
        display: 'flex', alignItems: 'center'
      }}>
        <div style={{ position: 'absolute', left: 14, color: 'var(--ink-3)', display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
          <Ico.search />
        </div>
        <input
          value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, author, ISBN…"
          style={{
            width: '100%', height: 40, padding: '0 14px 0 42px',
            borderRadius: 999, border: '1px solid var(--line)',
            background: 'var(--card)', color: 'var(--ink)',
            fontFamily: 'inherit', fontSize: 14, outline: 'none'
          }} />
        
        <span className="mono" style={{
          position: 'absolute', right: 12, fontSize: 11, color: 'var(--ink-3)',
          background: 'var(--inset)', padding: '2px 6px', borderRadius: 4,
          border: '1px solid var(--line)'
        }}>⌘K</span>
      </div>

      {/* Right cluster — pinned to far right; order: notification, profile, ask AI */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            style={{
              ...iconBtnStyle,
              background: notifOpen ? 'var(--inset)' : 'transparent',
              borderColor: notifOpen ? 'var(--line)' : 'transparent'
            }}
            title="Notifications">
            
            <Ico.bell />
            <NotifBadge count={notifs.filter((n) => n.unread).length} />
          </button>
          <NotifPopover open={notifOpen} onClose={() => setNotifOpen(false)}
          setView={setView} openBook={openBook}
          items={notifs} setItems={setNotifs} />
        </div>
        <button style={{ ...iconBtnStyle, gap: 8, width: 'auto', padding: '4px 10px 4px 4px' }}>
          <Avatar member={ME} size={32} />
          <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{ME.name}</div>
            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)' }}>{ME.card}</div>
          </div>
        </button>
        <AIPanelTrigger open={aiOpen} onClick={() => setAiOpen((o) => !o)} />
      </div>
    </header>);

}

// ─────────────────────────────────────────────────────────────
// Notifications popover
// ─────────────────────────────────────────────────────────────
const NOTIFS = [
{ id: 'n0', kind: 'rejected', title: 'Pickup request rejected', body: 'Klara and the Sun · Book missing from shelf — staff have been notified', time: '8 min ago', unread: true, bookId: 'b09', reasonId: 'missing' },
{ id: 'n1', kind: 'ready', title: 'Educated is ready for pickup', body: 'Central Branch · pick up by May 16, 19:00', time: '12 min ago', unread: true, bookId: 'b06' },
{ id: 'n2', kind: 'overdue', title: 'Project Hail Mary is 3 days overdue', body: '$3.00 fine accruing · renew or return', time: '2h ago', unread: true, bookId: 'b07' },
{ id: 'n3', kind: 'due', title: 'Clean Code is due in 3 days', body: 'Renew before May 18 to avoid a fine', time: 'Yesterday', unread: true, bookId: 'b02' },
{ id: 'n4', kind: 'queue', title: 'Your hold moved up', body: 'Designing Data-Intensive Apps · now #3 in queue', time: '2 days ago', unread: false, bookId: 'b01' },
{ id: 'n5', kind: 'reco', title: 'New recommendation', body: 'Klara and the Sun — based on what you\'ve loved', time: '3 days ago', unread: false, bookId: 'b09' },
{ id: 'n6', kind: 'system', title: 'Spring reading challenge', body: 'You\'re 3 books ahead of pace. Keep going.', time: 'May 10', unread: false }];


function NotifPopover({ open, onClose, setView, openBook, items, setItems }) {
  const unreadCount = items.filter((i) => i.unread).length;
  const markAll = () => setItems((arr) => arr.map((i) => ({ ...i, unread: false })));
  const markOne = (id) => setItems((arr) => arr.map((i) => i.id === id ? { ...i, unread: false } : i));

  const onSelect = (n) => {
    markOne(n.id);
    onClose();
    if (n.bookId && openBook) openBook(n.bookId);else
    if (setView) setView('notifications');
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      className="fade-up"
      style={{
        position: 'absolute', top: 'calc(100% + 10px)', right: -8,
        width: 400,
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: 14,
        boxShadow: '0 24px 60px -20px rgba(0,0,0,0.25), 0 8px 24px -8px rgba(0,0,0,0.12)',
        overflow: 'hidden',
        zIndex: 50
      }}>
      
      {/* Arrow / pointer */}
      <span style={{
        position: 'absolute', top: -7, right: 18,
        width: 12, height: 12, background: 'var(--surface)',
        borderTop: '1px solid var(--line)', borderLeft: '1px solid var(--line)',
        transform: 'rotate(45deg)'
      }} />

      <header style={{
        padding: '14px 16px',
        display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '1px solid var(--line)'
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>Notifications</span>
          {unreadCount > 0 &&
          <span className="mono" style={{
            fontSize: 11, padding: '2px 7px', borderRadius: 999,
            background: 'var(--stamp-tint)', color: 'var(--stamp)', fontWeight: 600
          }}>{unreadCount}</span>
          }
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={markAll} disabled={unreadCount === 0} style={{
          background: 'transparent', border: 0, padding: 0, cursor: unreadCount ? 'pointer' : 'default',
          fontSize: 12.5, color: unreadCount ? 'var(--ink-2)' : 'var(--ink-4)', fontWeight: 500
        }}>Mark all read</button>
      </header>

      <div className="athenaeum-scroll" style={{
        maxHeight: 420, overflowY: 'auto'
      }}>
        {items.map((n) => <NotifRow key={n.id} n={n} onClick={() => onSelect(n)} />)}
      </div>

      <footer style={{
        padding: '10px 16px', borderTop: '1px solid var(--line)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <a href="#" style={{ fontSize: 12.5, color: 'var(--ink-2)', textDecoration: 'none', fontWeight: 500 }}>
          Notification settings
        </a>
        <button
          onClick={() => {onClose();setView && setView('notifications');}}
          style={{
            background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
            fontSize: 12.5, color: 'var(--ink)', fontWeight: 600
          }}>
          View all →
        </button>
      </footer>
    </div>);

}

function NotifBadge({ count }) {
  if (!count) return null;
  const wide = count > 9;
  return (
    <span
      style={{
        position: 'absolute', top: 2, right: 2,
        minWidth: 13, height: 13, padding: wide ? '0 3px' : 0,
        borderRadius: 999,
        background: 'var(--stamp)', color: '#FFF',
        fontSize: 9, fontWeight: 700, lineHeight: '13px',
        textAlign: 'center',
        border: '1.5px solid var(--surface)',
        boxSizing: 'content-box',
        fontFamily: 'var(--mono)', letterSpacing: '-0.02em',
        pointerEvents: 'none'
      }}>
      
      {wide ? '9+' : count}
    </span>);

}

function NotifRow({ n, onClick }) {
  const kinds = {
    ready: { icon: Ico.bookmark, bg: 'var(--moss-tint)', fg: 'var(--moss)' },
    overdue: { icon: Ico.warn, bg: 'var(--stamp-tint)', fg: 'var(--stamp)' },
    due: { icon: Ico.clock, bg: 'var(--amber-tint)', fg: 'var(--amber)' },
    queue: { icon: Ico.queue, bg: 'var(--inset)', fg: 'var(--ink-2)' },
    reco: { icon: Ico.sparkle, bg: 'var(--plum-tint)', fg: 'var(--plum)' },
    rejected: { icon: Ico.warn, bg: 'var(--stamp-tint)', fg: 'var(--stamp)' },
    system: { icon: Ico.bell, bg: 'var(--inset)', fg: 'var(--ink-2)' }
  };
  const k = kinds[n.kind] || kinds.system;
  const Icon = k.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'grid', gridTemplateColumns: '32px 1fr auto', gap: 12,
        width: '100%', textAlign: 'left',
        padding: '12px 16px',
        background: n.unread ? 'var(--inset)' : 'transparent',
        border: 0, borderBottom: '1px solid var(--line)',
        cursor: 'pointer',
        transition: 'background-color 180ms var(--ease-out)',
        position: 'relative'
      }}
      onMouseEnter={(e) => {if (!n.unread) e.currentTarget.style.background = 'var(--inset)';}}
      onMouseLeave={(e) => {if (!n.unread) e.currentTarget.style.background = 'transparent';}}>
      
      <span style={{
        width: 32, height: 32, borderRadius: '50%',
        background: k.bg, color: k.fg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0
      }}>
        <Icon />
      </span>
      <div style={{ minWidth: 0 }}>
        <div style={{
          fontSize: 13.5, fontWeight: n.unread ? 600 : 500,
          color: 'var(--ink)', lineHeight: 1.35
        }}>{n.title}</div>
        <div style={{
          fontSize: 12, color: 'var(--ink-3)', marginTop: 3, lineHeight: 1.4,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
        }}>{n.body}</div>
        <div style={{
          fontSize: 11, color: 'var(--ink-4)', marginTop: 6,
          fontFamily: 'var(--mono)'
        }}>{n.time}</div>
      </div>
      {n.unread &&
      <span style={{
        width: 7, height: 7, borderRadius: '50%',
        background: 'var(--stamp)', marginTop: 14,
        flexShrink: 0
      }} />
      }
    </button>);

}

const iconBtnStyle = {
  position: 'relative',
  width: 40, height: 40, borderRadius: 8,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'transparent', border: '1px solid transparent', color: 'var(--ink-2)',
  cursor: 'pointer'
};

// ─────────────────────────────────────────────────────────────
// Side nav
// ─────────────────────────────────────────────────────────────
function SideNav({ view, setView, collapsed, setCollapsed }) {
  const items = [
  { id: 'browse', label: 'Browse', icon: Ico.book },
  { id: 'shelf', label: 'My Shelf', icon: Ico.shelf, badge: MY_BORROWS.length },
  { id: 'fines', label: 'Fines', icon: Ico.coins, badge: MY_FINES.filter((f) => f.status === 'Unpaid').length, badgeTone: 'unpaid' },
  { id: 'history', label: 'History', icon: Ico.clock }];

  return (
    <nav className="sidenav" style={{
      width: collapsed ? 64 : 220,
      borderRight: '1px solid var(--line)',
      background: 'var(--surface)',
      padding: collapsed ? '20px 10px' : '24px 16px',
      gap: 24
    }}>
      <div>
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          paddingLeft: collapsed ? 0 : 8, marginBottom: 8,
          minHeight: 26
        }}>
          {!collapsed && <div className="eyebrow">Library</div>}
          <SidebarToggle collapsed={collapsed} onClick={() => setCollapsed((c) => !c)} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map((it) =>
          <NavItem
            key={it.id}
            icon={it.icon} label={it.label}
            badge={it.badge} badgeTone={it.badgeTone}
            active={view === it.id || view === 'book' && it.id === 'browse'}
            collapsed={collapsed}
            onClick={() => setView(it.id)} />

          )}
        </div>
      </div>

      {/* Reading goal card — collapses away when nav is collapsed */}
      <Collapsible open={!collapsed}>
        <div style={{
          background: 'var(--card)', borderRadius: 10, padding: 14,
          border: '1px solid var(--line)'
        }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>2026 Reading</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span className="display" style={{ fontSize: 36, color: 'var(--ink)' }}>14</span>
            <span style={{ color: 'var(--ink-3)', fontSize: 13 }}>/ 24 books</span>
          </div>
          <div style={{
            marginTop: 10, height: 4, background: 'var(--inset)', borderRadius: 999, overflow: 'hidden'
          }}>
            <div style={{
              width: '58%', height: '100%', background: 'var(--stamp)',
              transition: 'width 600ms cubic-bezier(0.16,1,0.3,1)'
            }} />
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--ink-3)' }}>
            On pace · 3 ahead of schedule
          </div>
        </div>
      </Collapsible>

      {/* Branch — hidden when collapsed */}
      <Collapsible open={!collapsed}>
        <div style={{ marginTop: 'auto', padding: 8, fontSize: 11, color: 'var(--ink-3)', lineHeight: 1.5 }}>
          <div style={{ color: 'var(--ink-2)', fontWeight: 500 }}>Athenæum · Central Branch</div>
          <div>Mon–Sat · 9 – 19h</div>
        </div>
      </Collapsible>
    </nav>);

}

// ─────────────────────────────────────────────────────────────
// Browse
// ─────────────────────────────────────────────────────────────
function BrowseView({ books, query, category, setCategory, openBook, reserved }) {
  const cats = ['All', 'Fiction', 'Engineering', 'History', 'Memoir', 'Sci-Fi', 'Science'];
  return (
    <div style={{ padding: '32px 40px 60px' }}>
      {/* Hero */}
      <section style={{
        position: 'relative',
        background: 'var(--feature-bg)', color: 'var(--feature-fg)',
        borderRadius: 14, padding: '36px 40px',
        marginBottom: 28,
        display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 32,
        overflow: 'hidden'
      }}>
        <div>
          <div className="eyebrow" style={{ color: 'var(--feature-sub)' }}>Reading room · Spring 2026</div>
          <h1 className="display" style={{ fontSize: 56, margin: '8px 0 14px', lineHeight: 1.02 }}>
            Books are <span style={{ fontStyle: 'italic', color: '#E2B158' }}>portals.</span><br />
            Step inside.
          </h1>
          <div style={{ display: 'flex', gap: 12, color: 'var(--feature-sub)', fontSize: 13 }}>
            <span><span className="num" style={{ color: 'var(--feature-fg)' }}>2,847</span> titles in catalog</span>
            <span style={{ opacity: 0.4 }}>·</span>
            <span><span className="num" style={{ color: 'var(--feature-fg)' }}>183</span> new this season</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', marginRight: -16 }}>
          {[BOOKS[6], BOOKS[7], BOOKS[4]].map((b, i) =>
          <div key={b.id} style={{ transform: `translateY(${i * 8}px) rotate(${(i - 1) * 4}deg)` }}>
              <Cover book={b} w={110} h={165} />
            </div>
          )}
        </div>
      </section>

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {cats.map((c) =>
          <button key={c} onClick={() => setCategory(c)} style={{
            padding: '6px 12px', borderRadius: 999,
            border: '1px solid ' + (category === c ? 'var(--ink)' : 'var(--line)'),
            background: category === c ? 'var(--ink)' : 'transparent',
            color: category === c ? 'var(--paper)' : 'var(--ink-2)',
            fontSize: 12.5, fontWeight: 500, cursor: 'pointer'
          }}>{c}</button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 13, color: 'var(--ink-3)' }}>
          <span className="num">{books.length} results</span>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px',
            background: 'transparent', border: '1px solid var(--line)', borderRadius: 6,
            cursor: 'pointer', color: 'var(--ink-2)', fontSize: 12.5
          }}>
            <Ico.filter /> Sort: Newest
          </button>
        </div>
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: 28
      }}>
        {books.map((b) =>
        <BookCard key={b.id} book={b} onClick={() => openBook(b.id)} reserved={reserved.has(b.id)} />
        )}
      </div>
    </div>);

}

function BookCard({ book, onClick, reserved }) {
  const status = book.available > 0 ? 'available' : reserved ? 'reserved' : 'borrowed';
  const label = book.available > 0 ?
  `${book.available} of ${book.copies} available` :
  reserved ? 'On hold for you' : 'All copies borrowed';
  return (
    <button onClick={onClick} style={{
      background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
      textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12
    }}>
      <Cover book={book} w="100%" h={220} style={{ width: '100%' }} />
      <div style={{ minHeight: 56 }}>
        <div style={{
          fontSize: 14, fontWeight: 500, lineHeight: 1.3,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden', textOverflow: 'ellipsis'
        }}>{book.title}</div>
        <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>
          {book.author}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: -6 }}>
        <Pill tone={status}>{label}</Pill>
        <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>{book.year}</span>
      </div>
    </button>);

}

// ─────────────────────────────────────────────────────────────
// Book detail
// ─────────────────────────────────────────────────────────────
function BookDetailView({ book, onBack, reserved, setReserved, borrowed, setBorrowed, pending, setPending }) {
  const isReserved = reserved.has(book.id);
  const isBorrowed = borrowed.has(book.id);
  const isPending = pending && pending.has(book.id);
  const [toast, setToast] = React.useState(null);
  const [borrowing, setBorrowing] = React.useState(false);
  const [pickupModal, setPickupModal] = React.useState(false);
  const [reserveConfirm, setReserveConfirm] = React.useState(null); // null | 'reserve' | 'cancel'
  const [reserving, setReserving] = React.useState(false);

  const flash = (text, tone = 'ok') => {
    setToast({ text, tone });
    setTimeout(() => setToast(null), 2200);
  };
  const openReserveFlow = () => {
    if (isBorrowed) return; // "cannot reserve if already borrowing same book"
    setReserveConfirm(isReserved ? 'cancel' : 'reserve');
  };
  const confirmReserve = () => {
    setReserving(true);
    setTimeout(() => {
      const n = new Set(reserved);
      if (reserveConfirm === 'cancel') {
        n.delete(book.id);
        flash('Hold cancelled', 'warn');
      } else {
        n.add(book.id);
        flash(`Reserved · you're in queue`);
      }
      setReserved(n);
      setReserving(false);
      setReserveConfirm(null);
    }, 500);
  };
  // "Borrow Now" — self-service flow:
  // 1. Member clicks Borrow now → confirmation modal explains pickup approval
  // 2. On confirm: creates a PendingBorrow request (book copy moves Available → PendingBorrow)
  // 3. Member walks in within the borrow-request expiry window
  // 4. Librarian scans + approves at the desk → PendingBorrow → Borrowed (the active borrow record + due date are created then)
  const openBorrowFlow = () => {
    if (!book.available || isBorrowed || isPending || borrowing) return;
    setPickupModal(true);
  };
  const confirmBorrowRequest = () => {
    setBorrowing(true);
    setTimeout(() => {
      const n = new Set(pending || []);
      n.add(book.id);
      setPending && setPending(n);
      setBorrowing(false);
      setPickupModal(false);
      flash('Request sent · pick up at the desk within 24h');
    }, 700);
  };
  const cancelPending = () => {
    if (!isPending) return;
    const n = new Set(pending);
    n.delete(book.id);
    setPending(n);
    flash('Pickup request cancelled', 'warn');
  };
  return (
    <div style={{ padding: '24px 40px 60px', position: 'relative' }}>
      {toast &&
      <div style={{
        position: 'fixed', top: 80, left: '50%', transform: 'translateX(-50%)', zIndex: 80,
        padding: '10px 18px', borderRadius: 999,
        background: toast.tone === 'warn' ? 'var(--stamp)' : 'var(--ink)', color: '#FFF',
        fontSize: 13, fontWeight: 500,
        boxShadow: '0 8px 24px -8px rgba(0,0,0,.25)',
        animation: 'pillIn 220ms var(--ease-out) both',
        display: 'flex', alignItems: 'center', gap: 8
      }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#FFF' }} />
          {toast.text}
        </div>
      }
      <button onClick={onBack} style={{
        height: 40, padding: '0 16px 0 12px', marginBottom: 24,
        display: 'inline-flex', alignItems: 'center', gap: 8,
        borderRadius: 999,
        background: 'var(--card)', color: 'var(--ink)',
        border: '1px solid var(--line-strong)',
        fontSize: 14, fontWeight: 600, cursor: 'pointer',
        boxShadow: '0 1px 2px rgba(0,0,0,.04)',
        transition: 'background-color 180ms var(--ease-out), border-color 180ms var(--ease-out), transform 180ms var(--ease-out)'
      }}
      onMouseEnter={(e) => {e.currentTarget.style.background = 'var(--inset)';}}
      onMouseLeave={(e) => {e.currentTarget.style.background = 'var(--card)';}}>
        
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
          <path d="M12 4L6 10l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 48 }}>
        <div>
          <Cover book={book} w={260} h={385} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
            <button
              onClick={isPending ? cancelPending : openBorrowFlow}
              disabled={!book.available || isBorrowed || borrowing}
              style={{
                padding: '12px 16px', borderRadius: 8,
                border: isPending ? '1px solid var(--amber)' : 0,
                background: isBorrowed ? 'var(--moss)' :
                isPending ? 'var(--amber-tint)' :
                book.available ? 'var(--ink)' :
                'var(--line)',
                color: isBorrowed ? '#FFF' :
                isPending ? 'var(--amber)' :
                book.available ? 'var(--paper)' :
                'var(--ink-3)',
                fontSize: 14, fontWeight: 500,
                cursor: book.available && !isBorrowed && !borrowing || isPending ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'background-color 200ms var(--ease-out)'
              }}>
              {borrowing ?
              <>
                    <svg width="14" height="14" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
                      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity=".25" />
                      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                    </svg> Requesting…
                  </> :
              isBorrowed ? <><Ico.check /> Currently borrowed</> :
              isPending ? <><Ico.clock /> Cancel pickup request</> :
              book.available ? <><Ico.book /> Borrow now</> :
              'No copies available'}
            </button>
            {/* Reserve = queue-based hold; only shown when no copies are in stock.
                  When a copy is Available the member uses "Borrow now" directly. */}
            {!book.available &&
            <button
              onClick={openReserveFlow}
              disabled={isBorrowed}
              title={isBorrowed ? 'You’re already borrowing this book' : undefined}
              style={{
                padding: '12px 16px', borderRadius: 8,
                border: '1px solid ' + (isReserved ? 'var(--stamp)' : 'var(--line)'),
                background: isReserved ? 'var(--stamp-tint)' : 'transparent',
                color: isBorrowed ? 'var(--ink-4)' :
                isReserved ? 'var(--stamp)' :
                'var(--ink-2)',
                opacity: isBorrowed ? 0.6 : 1,
                fontSize: 14, fontWeight: 500,
                cursor: isBorrowed ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}>
              {isBorrowed ? <><Ico.bookmark /> Cannot reserve · already borrowing</> :
              isReserved ? <><Ico.bookmarkFill /> Reserved · tap to cancel</> :
              <><Ico.bookmark /> Place on hold</>}
            </button>
            }
          </div>
        </div>

        <div>
          <div className="eyebrow">{book.category} · {book.year}</div>
          <h1 className="display" style={{
            fontSize: 56, margin: '8px 0 6px', lineHeight: 1, color: 'var(--ink)',
            letterSpacing: '-0.015em'
          }}>{book.title}</h1>
          <div style={{
            fontFamily: 'var(--display)', fontStyle: 'italic',
            fontSize: 22, color: 'var(--ink-2)', marginBottom: 24
          }}>by {book.author}</div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 24, padding: '16px 0',
            borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)',
            marginBottom: 24
          }}>
            <Stat label="Rating" value={
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Ico.star style={{ color: 'var(--amber)' }} />{book.rating}
              </span>
            } />
            <Divider />
            <Stat label="Pages" value={book.pages} />
            <Divider />
            <Stat label="ISBN" value={<span className="mono" style={{ fontSize: 13 }}>{book.isbn}</span>} />
            <Divider />
            <Stat label="Copies" value={`${book.available} / ${book.copies}`} />
            <Divider />
            <Stat label="Status" value={
            isPending ? <Pill tone="borrowed">Pending pickup</Pill> :
            book.available > 0 ? <Pill tone="available">Available</Pill> :
            isReserved ? <Pill tone="reserved">On hold · #4</Pill> :
            <Pill tone="borrowed">Borrowed</Pill>
            } />
          </div>

          <p style={{
            fontFamily: 'var(--display)', fontSize: 22, lineHeight: 1.4,
            color: 'var(--ink)', margin: '0 0 28px', maxWidth: 640
          }}>{book.summary}</p>

          {/* Pending-pickup banner — "Borrow Now" lifecycle in flight */}
          {isPending &&
          <div style={{
            background: 'var(--ink)', color: 'var(--paper)',
            borderRadius: 12, padding: '20px 22px', marginBottom: 24, maxWidth: 640,
            position: 'relative', overflow: 'hidden'
          }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <span style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'var(--amber-tint)', color: 'var(--amber)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}><Ico.clock /></span>
                <div style={{ flex: 1 }}>
                  <div className="eyebrow" style={{ color: '#A39A8A' }}>Pending pickup</div>
                  <div style={{ fontSize: 16, fontWeight: 500, marginTop: 2 }}>
                    Reserved at Central Branch · expires May 16, 13:08
                  </div>
                </div>
                <span className="mono" style={{
                padding: '4px 10px', borderRadius: 999,
                background: 'var(--amber)', color: '#1A1714',
                fontSize: 11, fontWeight: 600, letterSpacing: '0.04em'
              }}>~23h LEFT</span>
              </div>
              <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr) auto', gap: 0,
              paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.08)'
            }}>
                <PickupStep n={1} title="Requested" sub="Today, 13:08" done />
                <PickupStep n={2} title="Walk in" sub="Bring your card" active />
                <PickupStep n={3} title="Approved" sub="At circulation desk" />
                <PickupStep n={4} title="Borrowed" sub="14-day loan starts" last />
              </div>
            </div>
          }

          {/* Reservation queue if unavailable */}
          {book.available === 0 &&
          <div style={{
            background: 'var(--card)', border: '1px solid var(--line)',
            borderRadius: 10, padding: 20, marginBottom: 24, maxWidth: 640
          }}>
              <div className="eyebrow" style={{ marginBottom: 12 }}>Reservation queue</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                {[1, 2, 3, 4, 5].map((n) => {
                const filled = n <= 3;
                const yours = isReserved && n === 4;
                return (
                  <div key={n} style={{
                    flex: 1, padding: '12px 8px', borderRadius: 6,
                    background: yours ? 'var(--stamp)' : filled ? 'var(--ink)' : 'var(--inset)',
                    color: yours || filled ? 'var(--paper)' : 'var(--ink-3)',
                    textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 500,
                    border: yours ? '1.5px solid var(--stamp)' : '0'
                  }}>{yours ? 'YOU' : `#${n}`}</div>);

              })}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 12 }}>
                {isReserved ?
              'Estimated wait · 12–18 days. You\'ll be notified when a copy is ready.' :
              'Expected wait if you reserve now · 14–20 days.'}
              </div>
            </div>
          }

          {/* Similar */}
          <div className="eyebrow" style={{ marginBottom: 12 }}>You might also like</div>
          <div style={{ display: 'flex', gap: 14 }}>
            {BOOKS.filter((b) => b.id !== book.id && b.category === book.category).slice(0, 4).map((b) =>
            <div key={b.id}><Cover book={b} w={88} h={132} /></div>
            )}
          </div>
        </div>
      </div>

      <BorrowRequestModal
        open={pickupModal}
        onClose={() => setPickupModal(false)}
        onConfirm={confirmBorrowRequest}
        book={book}
        submitting={borrowing} />
      

      <ReserveConfirmModal
        open={!!reserveConfirm}
        mode={reserveConfirm}
        book={book}
        onClose={() => setReserveConfirm(null)}
        onConfirm={confirmReserve}
        submitting={reserving} />
      
    </div>);

}

// Pending-pickup progress step (used inside the pending-pickup banner)
function PickupStep({ n, title, sub, done, active, last }) {
  const fg = done ? 'var(--moss)' : active ? 'var(--amber)' : '#A39A8A';
  const bg = done ? 'var(--moss-tint)' : active ? 'var(--amber-tint)' : 'rgba(255,255,255,0.05)';
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, paddingRight: last ? 0 : 12,
      borderRight: last ? 0 : '1px solid rgba(255,255,255,0.08)'
    }}>
      <span style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: bg, color: fg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600
      }}>{done ? <Ico.check /> : n}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12.5, color: active || done ? 'var(--paper)' : '#A39A8A', fontWeight: 500 }}>
          {title}
        </div>
        <div className="mono" style={{ fontSize: 10, color: '#847E73', marginTop: 2 }}>{sub}</div>
      </div>
    </div>);

}

// "Borrow Now" pickup confirmation — explains the in-person approval step
// before sending the pending request.
function BorrowRequestModal({ open, onClose, onConfirm, book, submitting }) {
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    let t;
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    } else if (mounted) {
      setShown(false);
      t = setTimeout(() => setMounted(false), 240);
    }
    return () => clearTimeout(t);
  }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {if (e.key === 'Escape') onClose();};
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!mounted) return null;
  return (
    <>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0, zIndex: 60,
        background: shown ? 'rgba(15,14,12,0.42)' : 'rgba(15,14,12,0)',
        backdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        WebkitBackdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        transition: 'background-color 240ms var(--ease-out), backdrop-filter 240ms var(--ease-out)'
      }} />
      <div role="dialog" style={{
        position: 'absolute', inset: 0, zIndex: 61,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24, pointerEvents: 'none'
      }}>
        <div style={{
          width: 500, maxWidth: '100%',
          background: 'var(--surface)', border: '1px solid var(--line)',
          borderRadius: 16, overflow: 'hidden', pointerEvents: 'auto',
          boxShadow: '0 24px 60px -20px rgba(0,0,0,.30)',
          transform: shown ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
          opacity: shown ? 1 : 0,
          transition: 'opacity 240ms var(--ease-out), transform 240ms var(--ease-out)'
        }}>
          <header style={{ padding: '20px 22px', borderBottom: '1px solid var(--line)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>Borrow now</div>
            <h2 className="display-i" style={{ fontSize: 24, margin: '4px 0 0', color: 'var(--ink)', lineHeight: 1.15 }}>
              Reserve <span style={{ fontStyle: 'italic' }}>{book.title}</span> for pickup
            </h2>
          </header>
          <div style={{ padding: '20px 22px 4px' }}>
            <p style={{ fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.55, margin: 0 }}>
              We’ll hold a copy under your name. <strong style={{ color: 'var(--ink)' }}>Walk into Central Branch within 24 hours</strong>, show your card at the circulation desk, and a librarian will hand over the book and start the 14-day loan.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
              <ChecklistRow
                ok
                label="Account active"
                sub={`Member · ${ME.card} · no holds`} />
              
              <ChecklistRow
                ok
                label="Within borrow limits"
                sub="2 of 5 books borrowed · 1 of 2 pending requests" />
              
              <ChecklistRow
                ok
                label="No blocking fines"
                sub="$4.00 unpaid · within tolerance" />
              
              <ChecklistRow
                ok
                label="Copy reserved"
                sub={`Hold shelf C-04 · barcode AB-72104`} />
              
            </div>
            <div style={{
              marginTop: 18, padding: '12px 14px', borderRadius: 10,
              background: 'var(--amber-tint)', display: 'flex', gap: 10
            }}>
              <span style={{ color: 'var(--amber)', flexShrink: 0 }}><Ico.warn /></span>
              <div style={{ fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
                If you don’t pick up within 24h, the request expires and the copy returns to the catalog.
              </div>
            </div>
          </div>
          <footer style={{
            padding: '16px 22px', display: 'flex', gap: 10, justifyContent: 'flex-end',
            background: 'var(--inset)'
          }}>
            <button onClick={onClose} style={{
              padding: '10px 16px', borderRadius: 8, border: '1px solid var(--line)',
              background: 'transparent', color: 'var(--ink-2)',
              fontSize: 13, fontWeight: 500, cursor: 'pointer'
            }}>Cancel</button>
            <button onClick={onConfirm} disabled={submitting} style={{
              padding: '10px 20px', borderRadius: 8, border: 0,
              background: 'var(--ink)', color: 'var(--paper)',
              fontSize: 13, fontWeight: 500, cursor: submitting ? 'wait' : 'pointer',
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              {submitting &&
              <svg width="13" height="13" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity=".25" />
                  <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                </svg>
              }
              {submitting ? 'Sending request…' : 'Confirm · Request pickup'}
            </button>
          </footer>
        </div>
      </div>
    </>);

}

// Reserve / cancel-reserve confirmation — light dialog matching the
// pickup-confirm modal pattern, but tuned for the queue-based hold flow.
function ReserveConfirmModal({ open, mode, book, onClose, onConfirm, submitting }) {
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    let t;
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    } else if (mounted) {
      setShown(false);
      t = setTimeout(() => setMounted(false), 240);
    }
    return () => clearTimeout(t);
  }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {if (e.key === 'Escape') onClose();};
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!mounted) return null;

  const cancelling = mode === 'cancel';

  return (
    <>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0, zIndex: 60,
        background: shown ? 'rgba(15,14,12,0.42)' : 'rgba(15,14,12,0)',
        backdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        WebkitBackdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        transition: 'background-color 240ms var(--ease-out), backdrop-filter 240ms var(--ease-out)'
      }} />
      <div role="dialog" style={{
        position: 'absolute', inset: 0, zIndex: 61,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24, pointerEvents: 'none'
      }}>
        <div style={{
          width: 460, maxWidth: '100%',
          background: 'var(--surface)', border: '1px solid var(--line)',
          borderRadius: 16, overflow: 'hidden', pointerEvents: 'auto',
          boxShadow: '0 24px 60px -20px rgba(0,0,0,.30)',
          transform: shown ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
          opacity: shown ? 1 : 0,
          transition: 'opacity 240ms var(--ease-out), transform 240ms var(--ease-out)'
        }}>
          <header style={{ padding: '20px 22px', borderBottom: '1px solid var(--line)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>
              {cancelling ? 'Cancel hold' : 'Place on hold'}
            </div>
            <h2 className="display-i" style={{ fontSize: 24, margin: '4px 0 0', color: 'var(--ink)', lineHeight: 1.15 }}>
              {cancelling ?
              <>Cancel your hold on <span style={{ fontStyle: 'italic' }}>{book.title}</span>?</> :
              <>Join the queue for <span style={{ fontStyle: 'italic' }}>{book.title}</span></>}
            </h2>
          </header>

          <div style={{ padding: '20px 22px 4px' }}>
            {cancelling ?
            <p style={{ fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.55, margin: 0 }}>
                You'll lose your place in the queue. If you decide to reserve again later, you'll re-enter at the back.
              </p> :

            <p style={{ fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.55, margin: 0 }}>
                We'll add you to the reservation queue. When it's your turn, the book moves to a hold shelf and you'll have <strong style={{ color: 'var(--ink)' }}>24 hours</strong> to pick it up at Central Branch.
              </p>
            }

            {!cancelling &&
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
                <ChecklistRow ok label="Within reservation limit" sub="2 of 3 active holds" />
                <ChecklistRow ok label="Not currently borrowing this title" sub="Cannot reserve a book you already have out" />
                <ChecklistRow ok label="Account in good standing" sub={`No blocking fines · ${ME.card}`} />
              </div>
            }

            {cancelling &&
            <div style={{
              marginTop: 16, padding: '12px 14px', borderRadius: 10,
              background: 'var(--stamp-tint)', display: 'flex', gap: 10
            }}>
                <span style={{ color: 'var(--stamp)', flexShrink: 0 }}><Ico.warn /></span>
                <div style={{ fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
                  Cancelling is immediate. Other members in queue will move up by one position.
                </div>
              </div>
            }
          </div>

          <footer style={{
            padding: '16px 22px', display: 'flex', gap: 10, justifyContent: 'flex-end',
            background: 'var(--inset)'
          }}>
            <button onClick={onClose} style={{
              padding: '10px 16px', borderRadius: 8, border: '1px solid var(--line)',
              background: 'transparent', color: 'var(--ink-2)',
              fontSize: 13, fontWeight: 500, cursor: 'pointer'
            }}>{cancelling ? 'Keep hold' : 'Not now'}</button>
            <button onClick={onConfirm} disabled={submitting} style={{
              padding: '10px 20px', borderRadius: 8, border: 0,
              background: cancelling ? 'var(--stamp)' : 'var(--ink)',
              color: cancelling ? '#FFF' : 'var(--paper)',
              fontSize: 13, fontWeight: 500, cursor: submitting ? 'wait' : 'pointer',
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              {submitting &&
              <svg width="13" height="13" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity=".25" />
                  <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                </svg>
              }
              {submitting ?
              cancelling ? 'Cancelling…' : 'Reserving…' :
              cancelling ? 'Yes, cancel hold' : 'Confirm · Place hold'}
            </button>
          </footer>
        </div>
      </div>
    </>);

}

// ─────────────────────────────────────────────────────────────
// Renew helpers + confirm modal
// Validation order matches the flow doc:
//   status = Borrowed → not overdue (unless rule allows) → no queued reservation → renew count under max
// ─────────────────────────────────────────────────────────────
function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function canRenew(br, rules) {
  if (br.status !== 'Borrowed' && br.status !== 'Overdue') {
    return { ok: false, reasonId: 'state', reason: 'Only active borrows can be renewed' };
  }
  if (br.status === 'Overdue' && !rules.allowRenewWhenOverdue) {
    return { ok: false, reasonId: 'overdue', reason: 'This loan is overdue · return it first' };
  }
  if (br.hasQueuedReservation && rules.blockRenewWhenReserved) {
    return { ok: false, reasonId: 'queued', reason: 'Another member has reserved this title' };
  }
  if (br.renewCount >= rules.maxRenewals) {
    return { ok: false, reasonId: 'max', reason: `Already renewed ${br.renewCount} of ${rules.maxRenewals} times` };
  }
  return { ok: true };
}

function RenewConfirmModal({ open, br, rules, onClose, onConfirm }) {
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  React.useEffect(() => {
    let t;
    if (open) {
      setMounted(true);
      setSubmitting(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    } else if (mounted) {
      setShown(false);
      t = setTimeout(() => setMounted(false), 240);
    }
    return () => clearTimeout(t);
  }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!mounted || !br) return null;

  const book = BookOf(br.bookId);
  const newDue = addDays(br.dueDate, rules.renewExtendDays);
  const state = canRenew(br, rules);

  const checks = [
    state.reasonId === 'state'
      ? { ok: false, label: 'Status must be Borrowed', sub: 'Current status: ' + br.status }
      : { ok: true,  label: 'Active borrow', sub: `Borrowed ${br.borrowedAt}` },
    state.reasonId === 'overdue'
      ? { ok: false, label: 'Loan is overdue', sub: 'Renew is disabled for overdue books · return it first' }
      : { ok: true,  label: 'Not overdue', sub: `Due ${br.dueDate}` },
    state.reasonId === 'queued'
      ? { ok: false, label: 'Reservation in queue', sub: 'Another member has reserved this title' }
      : { ok: true,  label: 'No queued reservation', sub: 'Title is not waiting for anyone else' },
    state.reasonId === 'max'
      ? { ok: false, label: 'Renew limit reached', sub: `${br.renewCount} of ${rules.maxRenewals} renewals used` }
      : { ok: true,  label: 'Under renew limit', sub: `${br.renewCount} of ${rules.maxRenewals} used · ${rules.maxRenewals - br.renewCount} remaining` },
  ];

  const submit = () => {
    setSubmitting(true);
    setTimeout(() => onConfirm(), 600);
  };

  return (
    <>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0, zIndex: 60,
        background: shown ? 'rgba(15,14,12,0.42)' : 'rgba(15,14,12,0)',
        backdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        WebkitBackdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        transition: 'background-color 240ms var(--ease-out), backdrop-filter 240ms var(--ease-out)',
      }}/>
      <div role="dialog" style={{
        position: 'absolute', inset: 0, zIndex: 61,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24, pointerEvents: 'none',
      }}>
        <div style={{
          width: 480, maxWidth: '100%',
          background: 'var(--surface)', border: '1px solid var(--line)',
          borderRadius: 16, overflow: 'hidden', pointerEvents: 'auto',
          boxShadow: '0 24px 60px -20px rgba(0,0,0,.30)',
          transform: shown ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
          opacity: shown ? 1 : 0,
          transition: 'opacity 240ms var(--ease-out), transform 240ms var(--ease-out)',
        }}>
          <header style={{ padding: '20px 22px', borderBottom: '1px solid var(--line)' }}>
            <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>Renew loan</div>
            <h2 className="display-i" style={{ fontSize: 24, margin: '4px 0 0', color: 'var(--ink)', lineHeight: 1.15 }}>
              Extend <span style={{ fontStyle: 'italic' }}>{book?.title}</span>
            </h2>
          </header>

          <div style={{ padding: '20px 22px 4px' }}>
            {/* Before / after dates */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center', gap: 12, marginBottom: 18,
              padding: '14px 16px', borderRadius: 10, background: 'var(--inset)',
            }}>
              <div>
                <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
                  CURRENT DUE
                </div>
                <div className="display" style={{ fontSize: 22, color: 'var(--ink-2)', marginTop: 4, lineHeight: 1 }}>
                  {br.dueDate}
                </div>
              </div>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="var(--ink-3)" strokeWidth="1.6" strokeLinecap="round">
                <path d="M5 10h10m-4-4 4 4-4 4"/>
              </svg>
              <div style={{ textAlign: 'right' }}>
                <div className="mono" style={{ fontSize: 10, color: 'var(--moss)', letterSpacing: '0.06em' }}>
                  NEW DUE (+{rules.renewExtendDays}D)
                </div>
                <div className="display" style={{ fontSize: 22, color: 'var(--moss)', marginTop: 4, lineHeight: 1 }}>
                  {newDue}
                </div>
              </div>
            </div>

            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.06em', marginBottom: 10 }}>
              VALIDATION
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {checks.map((c, i) => <ChecklistRow key={i} {...c}/>)}
            </div>

            {!state.ok && (
              <div style={{
                marginTop: 16, padding: '12px 14px', borderRadius: 10,
                background: 'var(--stamp-tint)', display: 'flex', gap: 10,
              }}>
                <span style={{ color: 'var(--stamp)', flexShrink: 0 }}><Ico.warn/></span>
                <div style={{ fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
                  <strong style={{ color: 'var(--ink)' }}>Renew rejected.</strong>{' '}
                  {state.reason}. You'll be notified with this reason if you submit.
                </div>
              </div>
            )}
          </div>

          <footer style={{
            padding: '16px 22px', display: 'flex', gap: 10, justifyContent: 'flex-end',
            background: 'var(--inset)',
          }}>
            <button onClick={onClose} style={{
              padding: '10px 16px', borderRadius: 8, border: '1px solid var(--line)',
              background: 'transparent', color: 'var(--ink-2)',
              fontSize: 13, fontWeight: 500, cursor: 'pointer',
            }}>Cancel</button>
            <button
              onClick={submit}
              disabled={!state.ok || submitting}
              style={{
                padding: '10px 20px', borderRadius: 8, border: 0,
                background: state.ok ? 'var(--ink)' : 'var(--inset)',
                color: state.ok ? 'var(--paper)' : 'var(--ink-3)',
                fontSize: 13, fontWeight: 500,
                cursor: state.ok && !submitting ? 'pointer' : 'not-allowed',
                display: 'inline-flex', alignItems: 'center', gap: 8,
              }}>
              {submitting && (
                <svg width="13" height="13" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity=".25"/>
                  <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
                </svg>
              )}
              {state.ok ? (submitting ? 'Renewing…' : 'Confirm · Renew loan') : 'Cannot renew'}
            </button>
          </footer>
        </div>
      </div>
    </>
  );
}

function ChecklistRow({ ok, label, sub }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span style={{
        width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
        background: ok ? 'var(--moss-tint)' : 'var(--stamp-tint)',
        color: ok ? 'var(--moss)' : 'var(--stamp)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1
      }}>{ok ? <Ico.check /> : <Ico.warn />}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{sub}</div>
      </div>
    </div>);

}

function Stat({ label, value }) {
  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 16, color: 'var(--ink)', fontWeight: 500 }}>{value}</div>
    </div>);

}
function Divider() {
  return <div style={{ width: 1, height: 32, background: 'var(--line)' }} />;
}

// ─────────────────────────────────────────────────────────────
// My Shelf
// ─────────────────────────────────────────────────────────────
// Renew policy snapshot — would come from admin rules in production.
// blockRenewWhenReserved is a FIXED policy (queue priority) — not configurable.
const RENEW_RULES = { maxRenewals: 2, renewExtendDays: 7, allowRenewWhenOverdue: false, blockRenewWhenReserved: true };

function ShelfView({ openBook }) {
  const [borrows, setBorrows] = React.useState(MY_BORROWS);
  const [renewing, setRenewing] = React.useState(null); // borrow record being renewed (null | br)
  const [toast, setToast] = React.useState(null);
  const flash = (t) => { setToast(t); setTimeout(() => setToast(n => n === t ? null : n), 2600); };

  const onRenewConfirm = (br) => {
    const newDue = addDays(br.dueDate, RENEW_RULES.renewExtendDays);
    setBorrows(arr => arr.map(b => b.id === br.id
      ? { ...b, dueDate: newDue, renewCount: b.renewCount + 1, status: 'Borrowed' }
      : b));
    setRenewing(null);
    const left = RENEW_RULES.maxRenewals - (br.renewCount + 1);
    flash({ tone: 'ok', text: `Renewed · due ${newDue} · ${left} renewal${left === 1 ? '' : 's'} left` });
  };

  return (
    <div style={{ padding: '32px 40px 60px', position: 'relative' }}>
      {toast && (
        <div style={{
          position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
          zIndex: 50, padding: '10px 18px', borderRadius: 999,
          background: toast.tone === 'warn' ? 'var(--stamp)' : 'var(--ink)',
          color: '#FFF', fontSize: 13, fontWeight: 500,
          boxShadow: '0 8px 24px -8px rgba(0,0,0,.25)',
          animation: 'pillIn 220ms var(--ease-out) both',
        }}>{toast.text}</div>
      )}
      <div className="eyebrow">Your account</div>
      <h1 className="display" style={{ fontSize: 48, margin: '8px 0 32px' }}>My Shelf</h1>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 }}>
        <ShelfStat label="Currently borrowed" value={MY_BORROWS.length} tone="borrowed" />
        <ShelfStat label="Pending pickup" value={MY_PENDING_BORROWS.length} tone="pending" />
        <ShelfStat label="On hold" value={MY_RESERVATIONS.length} tone="reserved" />
        <ShelfStat label="Unpaid fines" value={`$${MY_FINES.filter((f) => f.status === 'Unpaid').reduce((s, f) => s + f.amount, 0).toFixed(2)}`} tone="unpaid" />
      </div>

      {/* Pending pickup — PendingBorrow requests waiting for librarian approval at the desk */}
      {MY_PENDING_BORROWS.length > 0 &&
      <section style={{ marginBottom: 40 }}>
          <SectionHead title="Pending pickup" count={MY_PENDING_BORROWS.length} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {MY_PENDING_BORROWS.map((pb) => {
            const book = BookOf(pb.bookId);
            if (!book) return null;
            return (
              <div key={pb.id} style={{
                background: 'var(--ink)', color: 'var(--paper)',
                borderRadius: 12, padding: 20, display: 'flex', gap: 16,
                position: 'relative', overflow: 'hidden'
              }}>
                  <Cover book={book} w={64} h={96} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="eyebrow" style={{ color: '#E2B158', marginBottom: 6 }}>
                      · Awaiting pickup at desk
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 2 }}>{book.title}</div>
                    <div style={{ fontSize: 12.5, color: '#B8B0A0', marginBottom: 10 }}>{book.author}</div>
                    <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#D4CCB8' }}>
                      <span style={{ color: 'var(--paper)' }}>{pb.branch} · {pb.shelf}</span><br />
                      Expires <span className="mono" style={{ color: 'var(--paper)' }}>May 16, 13:08</span> · bring your library card
                    </div>
                  </div>
                  <div style={{
                  position: 'absolute', top: 14, right: 14,
                  fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600,
                  padding: '4px 10px', borderRadius: 999,
                  background: 'var(--amber)', color: '#1A1714'
                }}>~23h LEFT</div>
                </div>);

          })}
          </div>
          <div style={{
          marginTop: 14, padding: '12px 16px', borderRadius: 10,
          background: 'var(--inset)', fontSize: 12.5, color: 'var(--ink-2)',
          lineHeight: 1.55, display: 'flex', gap: 10, maxWidth: 880
        }}>
            <span style={{ color: 'var(--ink-3)', flexShrink: 0 }}><Ico.book /></span>
            <div>
              <strong style={{ color: 'var(--ink)' }}>How pickup works.</strong>{' '}
              Walk into Central Branch within the pickup window. Show your card at the desk;
              the librarian scans it and the book to approve the loan. The 14-day borrow period starts at that moment.
            </div>
          </div>
        </section>
      }

      {/* Active borrows */}
      <section style={{ marginBottom: 40 }}>
        <SectionHead title="Checked out" count={borrows.length} />
        <div style={{
          background: 'var(--card)', borderRadius: 10, border: '1px solid var(--line)',
          overflow: 'hidden'
        }}>
          {borrows.map((br, i) => {
            const book = BookOf(br.bookId);
            const due = dueLabel(br.dueDate);
            const renewState = canRenew(br, RENEW_RULES);
            return (
              <div key={br.id} style={{
                display: 'grid', gridTemplateColumns: '60px 1fr 150px 120px 80px 150px',
                gap: 18, alignItems: 'center',
                padding: '16px 20px',
                borderTop: i ? '1px solid var(--line)' : 0
              }}>
                <Cover book={book} w={48} h={70} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{book.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 2 }}>{book.author}</div>
                </div>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 4 }}>Due</div>
                  <Pill tone={due.tone}>{due.text}</Pill>
                </div>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 4 }}>Borrowed</div>
                  <div className="mono" style={{ fontSize: 12.5 }}>{br.borrowedAt}</div>
                </div>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 4 }}>Renews</div>
                  <div className="mono" style={{ fontSize: 12.5, color: br.renewCount >= RENEW_RULES.maxRenewals ? 'var(--stamp)' : 'var(--ink)' }}>
                    {br.renewCount} / {RENEW_RULES.maxRenewals}
                  </div>
                </div>
                <button
                  onClick={() => setRenewing(br)}
                  disabled={!renewState.ok}
                  title={renewState.ok ? `Extend due date by ${RENEW_RULES.renewExtendDays} days` : renewState.reason}
                  style={{
                    padding: '8px 12px', borderRadius: 6,
                    border: '1px solid ' + (renewState.ok ? 'var(--line-strong)' : 'var(--line)'),
                    background: renewState.ok ? 'var(--card)' : 'transparent',
                    color: renewState.ok ? 'var(--ink)' : 'var(--ink-4)',
                    cursor: renewState.ok ? 'pointer' : 'not-allowed',
                    fontSize: 12.5, fontWeight: 500,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    opacity: renewState.ok ? 1 : 0.6,
                  }}
                >
                  <Ico.clock/> Renew
                </button>
              </div>);

          })}
        </div>
      </section>

      <RenewConfirmModal
        open={!!renewing}
        br={renewing}
        rules={RENEW_RULES}
        onClose={() => setRenewing(null)}
        onConfirm={() => onRenewConfirm(renewing)}
      />

      {/* Reservations */}
      <section>
        <SectionHead title="On hold" count={MY_RESERVATIONS.length} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {MY_RESERVATIONS.map((rs) => {
            const book = BookOf(rs.bookId);
            const ready = rs.status === 'ReadyForPickup';
            return (
              <div key={rs.id} style={{
                background: ready ? 'var(--forest)' : 'var(--card)',
                color: ready ? 'var(--paper)' : 'var(--ink)',
                borderRadius: 10, padding: 20, display: 'flex', gap: 16,
                border: '1px solid ' + (ready ? 'var(--forest)' : 'var(--line)'),
                position: 'relative', overflow: 'hidden'
              }}>
                <Cover book={book} w={64} h={96} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  {ready ?
                  <div className="eyebrow" style={{ color: '#9FBFAF', marginBottom: 6 }}>
                      ★ Ready for pickup
                    </div> :

                  <div className="eyebrow" style={{ marginBottom: 6 }}>In queue · position #{rs.queueNumber}</div>
                  }
                  <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 2 }}>{book.title}</div>
                  <div style={{ fontSize: 12.5, opacity: 0.75, marginBottom: 10 }}>{book.author}</div>
                  {ready ?
                  <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                      Pick up by <span className="mono">May 16</span>, 19:00<br />
                      <span style={{ opacity: 0.75 }}>Central Branch · Reserve shelf B-12</span>
                    </div> :

                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>
                      Estimated wait · 9–14 days
                    </div>
                  }
                </div>
                {ready &&
                <div style={{
                  position: 'absolute', top: 14, right: 14,
                  fontFamily: 'var(--mono)', fontSize: 11,
                  padding: '4px 8px', background: 'rgba(255,255,255,.15)',
                  borderRadius: 4
                }}>1d left</div>
                }
              </div>);

          })}
        </div>
      </section>
    </div>);

}

function ShelfStat({ label, value, tone }) {
  const map = {
    borrowed: 'var(--amber)', reserved: 'var(--plum)',
    overdue: 'var(--stamp)', unpaid: 'var(--stamp)',
    pending: 'var(--amber)'
  };
  return (
    <div style={{
      background: 'var(--card)', borderRadius: 10, padding: 18,
      border: '1px solid var(--line)',
      borderLeft: `3px solid ${map[tone] || 'var(--ink-3)'}`
    }}>
      <div className="eyebrow">{label}</div>
      <div className="display" style={{ fontSize: 36, marginTop: 6, color: 'var(--ink)' }}>{value}</div>
    </div>);

}

function SectionHead({ title, count, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <h2 className="display" style={{ fontSize: 22, margin: 0 }}>{title}</h2>
        {count !== undefined &&
        <span className="mono" style={{ color: 'var(--ink-3)', fontSize: 13 }}>{count}</span>
        }
      </div>
      {action}
    </div>);

}

// ─────────────────────────────────────────────────────────────
// Fines
// ─────────────────────────────────────────────────────────────
function FinesView() {
  const [fines, setFines] = React.useState(MY_FINES);
  const [payOpen, setPayOpen] = React.useState(false);
  const unpaidItems = fines.filter((f) => f.status === 'Unpaid');
  const unpaid = unpaidItems.reduce((s, f) => s + f.amount, 0);

  const onPaid = () => {
    // Mark all unpaid as paid
    const today = new Date().toISOString().slice(0, 10);
    setFines((arr) => arr.map((f) => f.status === 'Unpaid' ? { ...f, status: 'Paid', paidAt: today } : f));
  };

  return (
    <div style={{ padding: '32px 40px 60px' }}>
      <div className="eyebrow">Account · Fines</div>
      <h1 className="display" style={{ fontSize: 48, margin: '8px 0 32px' }}>Outstanding charges</h1>

      <div style={{
        background: 'var(--feature-bg)', color: 'var(--feature-fg)', borderRadius: 14,
        padding: '32px 36px', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 32, maxWidth: 720
      }}>
        <div>
          <div className="eyebrow" style={{ color: 'var(--feature-sub)' }}>Total due</div>
          <div className="display" style={{ fontSize: 64, lineHeight: 1, marginTop: 6 }}>
            $<span className="num">{unpaid.toFixed(2)}</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--feature-sub)', marginTop: 8 }}>
            {unpaid > 0 ?
            `${unpaidItems.length} outstanding charge${unpaidItems.length === 1 ? '' : 's'} · Borrow rights paused` :
            'All paid · Borrow rights restored'}
          </div>
        </div>
        <button
          onClick={() => unpaid > 0 && setPayOpen(true)}
          disabled={unpaid === 0}
          style={{
            padding: '14px 28px', borderRadius: 999,
            background: unpaid > 0 ? 'var(--stamp)' : 'rgba(255,255,255,.10)',
            color: unpaid > 0 ? '#FFF' : 'var(--feature-sub)',
            border: 0, fontSize: 14, fontWeight: 500,
            cursor: unpaid > 0 ? 'pointer' : 'default'
          }}>
          {unpaid > 0 ? `Pay $${unpaid.toFixed(2)} →` : 'No balance'}
        </button>
      </div>

      <SectionHead title="Charges" count={fines.length} />
      <div style={{ background: 'var(--card)', borderRadius: 10, border: '1px solid var(--line)', maxWidth: 880 }}>
        {fines.map((f, i) =>
        <div key={f.id} style={{
          display: 'grid', gridTemplateColumns: '1fr 120px 110px 110px',
          gap: 20, padding: '18px 20px',
          borderTop: i ? '1px solid var(--line)' : 0, alignItems: 'center'
        }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{f.reason}</div>
              {f.paidAt &&
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 4 }}>
                  Paid {f.paidAt}
                </div>
            }
            </div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>{f.borrowId}</div>
            <Pill tone={f.status === 'Paid' ? 'paid' : 'unpaid'}>{f.status}</Pill>
            <div className="display" style={{ fontSize: 22, textAlign: 'right' }}>
              ${f.amount.toFixed(2)}
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 24, padding: 20, background: 'var(--amber-tint)', borderRadius: 10, maxWidth: 880, display: 'flex', gap: 12 }}>
        <div style={{ color: 'var(--amber)', flex: '0 0 auto' }}><Ico.warn /></div>
        <div style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--ink)' }}>Heads up.</strong> While charges are outstanding, you may continue to return books but cannot borrow new ones. Fines accrue at $1.00 per day overdue per item.
        </div>
      </div>

      <PayFineModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        items={unpaidItems}
        total={unpaid}
        onPaid={onPaid} />
      
    </div>);

}

// ─────────────────────────────────────────────────────────────
// Pay fine — multi-step modal: method → confirm → done
// ─────────────────────────────────────────────────────────────
function PayFineModal({ open, onClose, items, total, onPaid }) {
  const [step, setStep] = React.useState('method'); // method | confirm | processing | done
  const [method, setMethod] = React.useState('card');
  const [card, setCard] = React.useState({ number: '•••• •••• •••• 4242', exp: '08/28', cvc: '•••' });
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    let t;
    if (open) {
      setStep('method');
      setMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    } else if (mounted) {
      setShown(false);
      t = setTimeout(() => setMounted(false), 240);
    }
    return () => clearTimeout(t);
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {if (e.key === 'Escape') onClose();};
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  const goConfirm = () => setStep('confirm');
  const submit = () => {
    setStep('processing');
    setTimeout(() => {
      onPaid();
      setStep('done');
    }, 1200);
  };

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0, zIndex: 60,
          background: shown ? 'rgba(15, 14, 12, 0.42)' : 'rgba(15, 14, 12, 0)',
          backdropFilter: shown ? 'blur(6px)' : 'blur(0px)',
          WebkitBackdropFilter: shown ? 'blur(6px)' : 'blur(0px)',
          transition: 'background-color 240ms var(--ease-out), backdrop-filter 240ms var(--ease-out)'
        }} />
      
      <div
        role="dialog"
        style={{
          position: 'absolute', inset: 0, zIndex: 61,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 24, pointerEvents: 'none'
        }}>
        
        <div style={{
          width: 460, maxWidth: '100%',
          background: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 16,
          boxShadow: '0 24px 60px -20px rgba(0,0,0,.30)',
          overflow: 'hidden',
          pointerEvents: 'auto',
          transform: shown ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
          opacity: shown ? 1 : 0,
          transition: 'opacity 240ms var(--ease-out), transform 240ms var(--ease-out)'
        }}>
          {step !== 'done' &&
          <header style={{
            padding: '16px 20px', borderBottom: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', gap: 10
          }}>
              <div style={{ flex: 1 }}>
                <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>
                  {step === 'method' ? 'Step 1 of 2 · Method' :
                step === 'confirm' ? 'Step 2 of 2 · Confirm' :
                'Processing'}
                </div>
                <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>
                  Pay outstanding balance
                </div>
              </div>
              <button onClick={onClose} title="Close" style={{
              width: 32, height: 32, borderRadius: 8, border: 0,
              background: 'transparent', color: 'var(--ink-3)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}><Ico.close /></button>
            </header>
          }

          <div style={{ padding: '20px 24px 22px' }}>
            {step === 'method' &&
            <PayMethodStep
              method={method} setMethod={setMethod}
              total={total} items={items}
              onContinue={goConfirm} />

            }
            {step === 'confirm' &&
            <PayConfirmStep
              method={method} card={card} setCard={setCard}
              total={total} items={items}
              onBack={() => setStep('method')}
              onSubmit={submit} />

            }
            {step === 'processing' && <PayProcessing total={total} />}
            {step === 'done' && <PayDone total={total} onClose={onClose} />}
          </div>
        </div>
      </div>
    </>);

}

function PayMethodStep({ method, setMethod, total, items, onContinue }) {
  const methods = [
  { id: 'card', label: 'Credit or debit card', sub: 'Visa ending 4242', icon: '💳' },
  { id: 'paypal', label: 'PayPal', sub: 'eleanor.v@athen.lib', icon: '🅿️' },
  { id: 'desk', label: 'Pay at the desk', sub: 'Central Branch · cash or card', icon: '🏛️' }];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{
        padding: '14px 16px', borderRadius: 10,
        background: 'var(--inset)', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--ink-2)', fontWeight: 500 }}>Total due</div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>
            {items.length} charge{items.length === 1 ? '' : 's'}
          </div>
        </div>
        <div className="display" style={{ fontSize: 28 }}>${total.toFixed(2)}</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {methods.map((m) => {
          const active = method === m.id;
          return (
            <button key={m.id} onClick={() => setMethod(m.id)} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '14px 16px', borderRadius: 10,
              background: active ? 'var(--inset)' : 'transparent',
              border: '1px solid ' + (active ? 'var(--ink)' : 'var(--line)'),
              color: 'var(--ink)', cursor: 'pointer', textAlign: 'left',
              transition: 'background-color 180ms var(--ease-out), border-color 180ms var(--ease-out)'
            }}>
              <span style={{ fontSize: 20 }}>{m.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{m.label}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{m.sub}</div>
              </div>
              <span style={{
                width: 16, height: 16, borderRadius: '50%',
                border: '1.5px solid ' + (active ? 'var(--ink)' : 'var(--line-strong)'),
                background: active ? 'var(--ink)' : 'transparent',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0
              }}>
                {active && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--paper)' }} />}
              </span>
            </button>);

        })}
      </div>

      <button onClick={onContinue} style={{
        marginTop: 4, height: 46, borderRadius: 10, border: 0,
        background: 'var(--ink)', color: 'var(--paper)',
        fontSize: 14.5, fontWeight: 500, cursor: 'pointer'
      }}>
        Continue
      </button>
    </div>);

}

function PayConfirmStep({ method, card, setCard, total, items, onBack, onSubmit }) {
  const label = method === 'card' ? 'Visa ending 4242' :
  method === 'paypal' ? 'PayPal · eleanor.v@athen.lib' :
  'Pay at the desk';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{
        padding: '14px 16px', borderRadius: 10,
        border: '1px solid var(--line)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>Paying with</div>
          <button onClick={onBack} style={{
            background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
            fontSize: 12.5, color: 'var(--ink-2)', textDecoration: 'underline', textUnderlineOffset: 3
          }}>Change</button>
        </div>
        <div style={{ fontSize: 14, fontWeight: 500, marginTop: 4 }}>{label}</div>
      </div>

      {method === 'card' &&
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12.5, color: 'var(--ink-2)', fontWeight: 500 }}>Card number</span>
            <input value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })}
          style={modalInput} />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--ink-2)', fontWeight: 500 }}>Expiry</span>
              <input value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })}
            style={modalInput} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--ink-2)', fontWeight: 500 }}>CVC</span>
              <input value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value })}
            style={modalInput} />
            </label>
          </div>
        </div>
      }

      <div style={{
        padding: '14px 16px', borderRadius: 10, background: 'var(--inset)',
        display: 'flex', flexDirection: 'column', gap: 10
      }}>
        {items.map((f) =>
        <div key={f.id} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          fontSize: 13, color: 'var(--ink-2)'
        }}>
            <span>{f.reason}</span>
            <span className="mono">${f.amount.toFixed(2)}</span>
          </div>
        )}
        <div style={{ height: 1, background: 'var(--line)' }} />
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'
        }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>Total</span>
          <span className="display" style={{ fontSize: 22 }}>${total.toFixed(2)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={onBack} style={{
          height: 46, padding: '0 18px', borderRadius: 10,
          background: 'transparent', color: 'var(--ink-2)',
          border: '1px solid var(--line-strong)',
          fontSize: 14, fontWeight: 500, cursor: 'pointer'
        }}>← Back</button>
        <button onClick={onSubmit} style={{
          flex: 1, height: 46, borderRadius: 10, border: 0,
          background: 'var(--ink)', color: 'var(--paper)',
          fontSize: 14.5, fontWeight: 500, cursor: 'pointer'
        }}>
          {method === 'desk' ? 'Reserve at the desk' : `Pay $${total.toFixed(2)}`}
        </button>
      </div>

      <div style={{ fontSize: 11.5, color: 'var(--ink-3)', textAlign: 'center', lineHeight: 1.5 }}>
        Secured by Athenæum · Funds settle within 1 business day.
      </div>
    </div>);

}

function PayProcessing({ total }) {
  return (
    <div style={{
      padding: '40px 12px', display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: 14
    }}>
      <svg width="32" height="32" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
        <circle cx="8" cy="8" r="6" stroke="var(--ink)" strokeWidth="1.6" fill="none" opacity="0.2" />
        <path d="M14 8a6 6 0 0 0-6-6" stroke="var(--ink)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ fontSize: 14, color: 'var(--ink-2)' }}>
        Processing ${total.toFixed(2)}…
      </div>
    </div>);

}

function PayDone({ total, onClose }) {
  const ref = String(Math.floor(Math.random() * 9e6) + 1e6);
  return (
    <div style={{
      padding: '32px 24px 8px', display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: 14, textAlign: 'center'
    }}>
      <div style={{
        width: 56, height: 56, borderRadius: '50%',
        background: 'var(--moss-tint)', color: 'var(--moss)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'pillIn 320ms var(--ease-out) both'
      }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className="display" style={{ margin: 0, fontSize: 28 }}>Payment confirmed</h2>
      <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.55, maxWidth: 320 }}>
        ${total.toFixed(2)} settled. Your borrow rights are restored — you can check out books again.
      </p>
      <div style={{
        marginTop: 4, padding: '8px 12px', borderRadius: 6,
        background: 'var(--inset)', fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--ink-3)'
      }}>Receipt · ATH-{ref}</div>
      <div style={{ display: 'flex', gap: 10, marginTop: 12, width: '100%' }}>
        <button onClick={onClose} style={{
          flex: 1, height: 44, borderRadius: 10,
          background: 'transparent', border: '1px solid var(--line-strong)',
          color: 'var(--ink-2)', fontSize: 14, fontWeight: 500, cursor: 'pointer'
        }}>Email receipt</button>
        <button onClick={onClose} style={{
          flex: 1, height: 44, borderRadius: 10, border: 0,
          background: 'var(--ink)', color: 'var(--paper)',
          fontSize: 14, fontWeight: 500, cursor: 'pointer'
        }}>Done</button>
      </div>
    </div>);

}

const modalInput = {
  height: 42, padding: '0 14px', borderRadius: 8,
  background: 'var(--surface)', color: 'var(--ink)',
  border: '1px solid var(--line-strong)',
  fontFamily: 'inherit', fontSize: 14, outline: 'none'
};

// ─────────────────────────────────────────────────────────────
// History
// ─────────────────────────────────────────────────────────────
function HistoryView({ openBook }) {
  return (
    <div style={{ padding: '32px 40px 60px' }}>
      <div className="eyebrow">Account · Borrowing</div>
      <h1 className="display" style={{ fontSize: 48, margin: '8px 0 32px' }}>Reading history</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 32 }}>
        <div>
          <SectionHead title="Returned" />
          <div style={{
            background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10,
            overflow: 'hidden'
          }}>
            {MY_HISTORY.map((h, i) => {
              const book = BookOf(h.bookId);
              return (
                <button key={i} onClick={() => openBook(book.id)} style={{
                  width: '100%', textAlign: 'left', background: 'transparent',
                  border: 0, padding: '14px 20px', cursor: 'pointer',
                  display: 'grid', gridTemplateColumns: '40px 1fr 100px 80px',
                  alignItems: 'center', gap: 16, color: 'inherit',
                  borderTop: i ? '1px solid var(--line)' : 0
                }}>
                  <Cover book={book} w={32} h={48} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{book.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{book.author}</div>
                  </div>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--ink-3)' }}>{h.returnedAt}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-2)' }}>{h.daysHeld} days</div>
                </button>);

            })}
          </div>
        </div>
        <aside>
          <SectionHead title="This year" />
          <div style={{
            background: 'var(--card)', border: '1px solid var(--line)',
            borderRadius: 10, padding: 20
          }}>
            <div className="eyebrow">Books read</div>
            <div className="display" style={{ fontSize: 56, lineHeight: 1, margin: '6px 0 16px' }}>14</div>
            <Spark data={[1, 2, 1, 3, 2, 4, 3, 2, 3, 2, 1, 3]} w={240} h={32} color="var(--stamp)" />
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)', fontSize: 12.5, color: 'var(--ink-3)', lineHeight: 1.6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Avg. days held</span><span className="mono" style={{ color: 'var(--ink)' }}>10.4</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>On-time returns</span><span className="mono" style={{ color: 'var(--ink)' }}>92%</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Top category</span><span style={{ color: 'var(--ink)' }}>Fiction</span></div>
            </div>
          </div>
        </aside>
      </div>
    </div>);

}

Object.assign(window, { MemberPortal });

// ─────────────────────────────────────────────────────────────
// Notifications full-page view
// ─────────────────────────────────────────────────────────────
function NotificationsView({ notifs, setNotifs, openBook, onBack }) {
  const [filter, setFilter] = React.useState('all'); // all | unread
  const unreadCount = notifs.filter((n) => n.unread).length;
  const shown = filter === 'unread' ? notifs.filter((n) => n.unread) : notifs;
  const markAll = () => setNotifs((arr) => arr.map((n) => ({ ...n, unread: false })));
  const markOne = (id) => setNotifs((arr) => arr.map((n) => n.id === id ? { ...n, unread: false } : n));
  const remove = (id) => setNotifs((arr) => arr.filter((n) => n.id !== id));
  const onSelect = (n) => {
    markOne(n.id);
    if (n.bookId && openBook) openBook(n.bookId);
  };

  return (
    <div style={{ padding: '32px 40px 60px', maxWidth: 880 }}>
      <button onClick={onBack} style={{
        height: 36, padding: '0 14px 0 10px', marginBottom: 20,
        display: 'inline-flex', alignItems: 'center', gap: 6,
        borderRadius: 999,
        background: 'var(--card)', color: 'var(--ink)',
        border: '1px solid var(--line-strong)',
        fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
        boxShadow: '0 1px 2px rgba(0,0,0,.04)'
      }}>
        <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
          <path d="M12 4L6 10l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 6 }}>
        <h1 className="display" style={{ fontSize: 40, margin: 0 }}>Notifications</h1>
        {unreadCount > 0 &&
        <span className="mono" style={{
          fontSize: 12, padding: '3px 9px', borderRadius: 999,
          background: 'var(--stamp-tint)', color: 'var(--stamp)', fontWeight: 600
        }}>{unreadCount} unread</span>
        }
      </div>
      <p style={{ margin: '4px 0 22px', color: 'var(--ink-3)', fontSize: 14, lineHeight: 1.5 }}>
        Holds ready, fines, due dates, and recommendations from Athenæum AI.
      </p>

      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 14px', marginBottom: 16,
        background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12
      }}>
        <div style={{
          display: 'inline-flex', gap: 4, padding: 3,
          background: 'var(--inset)', borderRadius: 8
        }}>
          {[
          { id: 'all', label: 'All', count: notifs.length },
          { id: 'unread', label: 'Unread', count: unreadCount }].
          map((t) => {
            const active = filter === t.id;
            return (
              <button key={t.id} onClick={() => setFilter(t.id)} style={{
                padding: '6px 12px', borderRadius: 6, border: 0, cursor: 'pointer',
                background: active ? 'var(--surface)' : 'transparent',
                color: active ? 'var(--ink)' : 'var(--ink-2)',
                fontSize: 13, fontWeight: 500,
                display: 'inline-flex', alignItems: 'center', gap: 6,
                boxShadow: active ? '0 1px 2px rgba(0,0,0,.04)' : 'none'
              }}>
                <span>{t.label}</span>
                <span className="mono" style={{
                  fontSize: 11, color: active ? 'var(--ink-3)' : 'var(--ink-4)'
                }}>{t.count}</span>
              </button>);

          })}
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={markAll} disabled={unreadCount === 0} style={{
          height: 32, padding: '0 12px', borderRadius: 8,
          border: '1px solid var(--line-strong)',
          background: 'var(--surface)', color: unreadCount ? 'var(--ink)' : 'var(--ink-4)',
          fontSize: 13, fontWeight: 500, cursor: unreadCount ? 'pointer' : 'not-allowed'
        }}>Mark all as read</button>
      </div>

      {/* List */}
      {shown.length === 0 ?
      <div style={{
        padding: '64px 24px', textAlign: 'center',
        border: '1px dashed var(--line)', borderRadius: 12, color: 'var(--ink-3)'
      }}>
          <div style={{ fontSize: 15, color: 'var(--ink-2)', fontWeight: 500, marginBottom: 6 }}>
            All caught up
          </div>
          <div style={{ fontSize: 13 }}>No unread notifications.</div>
        </div> :

      <div style={{
        background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12,
        overflow: 'hidden'
      }}>
          {shown.map((n, i) =>
        <NotifFullRow
          key={n.id} n={n}
          onClick={() => onSelect(n)}
          onMarkRead={() => markOne(n.id)}
          onRemove={() => remove(n.id)}
          divider={i < shown.length - 1} />

        )}
        </div>
      }
    </div>);

}

function NotifFullRow({ n, onClick, onMarkRead, onRemove, divider }) {
  const kinds = {
    ready: { icon: Ico.bookmark, bg: 'var(--moss-tint)', fg: 'var(--moss)' },
    overdue: { icon: Ico.warn, bg: 'var(--stamp-tint)', fg: 'var(--stamp)' },
    due: { icon: Ico.clock, bg: 'var(--amber-tint)', fg: 'var(--amber)' },
    queue: { icon: Ico.queue, bg: 'var(--inset)', fg: 'var(--ink-2)' },
    reco: { icon: Ico.sparkle, bg: 'var(--plum-tint)', fg: 'var(--plum)' },
    rejected: { icon: Ico.warn, bg: 'var(--stamp-tint)', fg: 'var(--stamp)' },
    system: { icon: Ico.bell, bg: 'var(--inset)', fg: 'var(--ink-2)' }
  };
  const k = kinds[n.kind] || kinds.system;
  const Icon = k.icon;
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '40px 1fr auto', gap: 16,
      padding: '18px 20px',
      borderBottom: divider ? '1px solid var(--line)' : 0,
      background: n.unread ? 'var(--inset)' : 'transparent',
      cursor: 'pointer',
      alignItems: 'flex-start',
      transition: 'background-color 180ms var(--ease-out)'
    }}
    onClick={onClick}>
      
      <span style={{
        width: 40, height: 40, borderRadius: '50%',
        background: k.bg, color: k.fg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, marginTop: 2
      }}>
        <Icon />
      </span>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{
            fontSize: 14.5, fontWeight: n.unread ? 600 : 500,
            color: 'var(--ink)', lineHeight: 1.35
          }}>{n.title}</span>
          {n.unread && <span style={{
            width: 6, height: 6, borderRadius: '50%', background: 'var(--stamp)',
            flexShrink: 0
          }} />}
        </div>
        <div style={{
          fontSize: 13, color: 'var(--ink-3)', marginTop: 4, lineHeight: 1.45
        }}>{n.body}</div>
        <div style={{
          fontSize: 11.5, color: 'var(--ink-4)', marginTop: 8,
          fontFamily: 'var(--mono)'
        }}>{n.time}</div>
      </div>
      <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
        {n.unread &&
        <button onClick={onMarkRead} title="Mark as read" style={notifActionBtn}>
            Mark read
          </button>
        }
        <button onClick={onRemove} title="Dismiss" style={{
          ...notifActionBtn, width: 30, padding: 0,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Ico.close />
        </button>
      </div>
    </div>);

}

const notifActionBtn = {
  height: 30, padding: '0 10px', borderRadius: 6,
  border: '1px solid var(--line-strong)',
  background: 'var(--surface)', color: 'var(--ink-2)',
  fontSize: 12, fontWeight: 500, cursor: 'pointer'
};