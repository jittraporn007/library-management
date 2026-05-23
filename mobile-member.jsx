// Mobile Member app — multi-screen flow inside IOSDevice frame

function MobileMember() {
  const [tab, setTab] = React.useState('home');
  const [bookId, setBookId] = React.useState(null);

  const screen = bookId ? 'detail' : tab;

  return (
    <IOSDevice>
      <div className="athenaeum mobile-touch" style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        background: 'var(--paper)', position: 'relative',
      }}>
        {screen !== 'detail' && <MM_Header/>}

        <div key={screen} className="mobile-screen" style={{
          flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column',
        }}>
          {screen === 'ai' || screen === 'detail' ? (
            <>
              {screen === 'ai' && <MM_AI/>}
              {screen === 'detail' && (
                <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
                  <MM_Detail bookId={bookId} onBack={() => setBookId(null)}/>
                </div>
              )}
            </>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
              {screen === 'home' && <MM_Home onOpen={setBookId}/>}
              {screen === 'shelf' && <MM_Shelf onOpen={setBookId}/>}
              {screen === 'search' && <MM_Search onOpen={setBookId}/>}
              {screen === 'account' && <MM_Account/>}
            </div>
          )}
        </div>

        {/* Bottom tab bar */}
        {screen !== 'detail' && <MM_TabBar tab={tab} setTab={setTab}/>}
      </div>
    </IOSDevice>
  );
}

// Compact global header — brand left, notifications + avatar right
function MM_Header() {
  return (
    <header style={{
      paddingTop: 52, paddingBottom: 10, paddingLeft: 20, paddingRight: 14,
      display: 'flex', alignItems: 'center', gap: 8,
      background: 'var(--surface)',
      borderBottom: '1px solid var(--line)',
      flexShrink: 0,
    }}>
      <span className="wordmark" style={{ fontSize: 20, color: 'var(--ink)' }}>Athenæum</span>
      <div style={{ flex: 1 }}/>
      <button title="Notifications" style={mmHeaderIconBtn}>
        <Ico.bell/>
        <span style={{
          position: 'absolute', top: 6, right: 6,
          width: 7, height: 7, borderRadius: '50%',
          background: 'var(--stamp)', border: '2px solid var(--surface)',
        }}/>
      </button>
      <button title="Profile" style={{
        width: 34, height: 34, borderRadius: '50%',
        background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
        overflow: 'hidden',
      }}>
        <Avatar member={ME} size={34}/>
      </button>
    </header>
  );
}

const mmHeaderIconBtn = {
  position: 'relative',
  width: 38, height: 38, borderRadius: 999,
  border: 0, background: 'transparent',
  color: 'var(--ink-2)', cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
};

function MM_TabBar({ tab, setTab }) {
  const items = [
    { id: 'home',    label: 'Discover',  icon: Ico.home },
    { id: 'search',  label: 'Search',    icon: Ico.search },
    { id: 'shelf',   label: 'My Shelf',  icon: Ico.shelf },
    { id: 'ai',      label: 'Ask',       icon: Ico.sparkle },
    { id: 'account', label: 'Account',   icon: Ico.user },
  ];
  return (
    <nav style={{
      display: 'flex', borderTop: '1px solid var(--line)', background: 'var(--surface)',
      padding: '8px 4px 22px', flexShrink: 0,
    }}>
      {items.map(it => {
        const active = tab === it.id;
        return (
          <button key={it.id} onClick={() => setTab(it.id)} style={{
            flex: 1, padding: '6px 0', background: 'transparent', border: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
            color: active ? 'var(--ink)' : 'var(--ink-3)', cursor: 'pointer',
          }}>
            <it.icon/>
            <span style={{ fontSize: 10, fontWeight: 500 }}>{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function MM_Home({ onOpen }) {
  return (
    <div style={{ padding: '8px 0 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Hero callout — ready for pickup */}
      <div style={{ padding: '0 20px' }}>
        <button onClick={() => onOpen('b06')} style={{
          width: '100%', textAlign: 'left', background: 'var(--forest)',
          color: 'var(--paper)', border: 0, borderRadius: 14, padding: 16,
          display: 'flex', gap: 14, alignItems: 'center', cursor: 'pointer',
        }}>
          <Cover book={BookOf('b06')} w={56} h={84}/>
          <div style={{ flex: 1 }}>
            <div className="eyebrow" style={{ color: '#A6BFB1' }}>★ Ready for pickup</div>
            <div style={{ fontSize: 16, fontWeight: 500, marginTop: 4 }}>Educated</div>
            <div style={{ fontSize: 12, color: '#A6BFB1', marginTop: 2 }}>Pick up by May 16, 19:00</div>
          </div>
          <Ico.arrow/>
        </button>
      </div>

      {/* Due soon */}
      <div>
        <div style={{ padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <h3 className="display" style={{ fontSize: 18, margin: 0 }}>Due soon</h3>
          <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>2 items</span>
        </div>
        <HScroller>
          {MY_BORROWS.map(br => {
            const b = BookOf(br.bookId);
            const due = dueLabel(br.dueDate);
            return (
              <button key={br.id} onClick={() => onOpen(b.id)} style={{
                flex: '0 0 auto', width: 138, background: 'var(--card)',
                border: '1px solid var(--line)', borderRadius: 12, padding: 12,
                textAlign: 'left', cursor: 'pointer', color: 'inherit',
                scrollSnapAlign: 'start',
              }}>
                <Cover book={b} w={114} h={170}/>
                <div style={{ fontSize: 12, fontWeight: 500, marginTop: 10, lineHeight: 1.3,
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{b.title}</div>
                <div style={{ marginTop: 8 }}><Pill tone={due.tone}>{due.text}</Pill></div>
              </button>
            );
          })}
        </HScroller>
      </div>

      {/* AI nudge */}
      <div style={{ padding: '0 20px' }}>
        <div style={{
          background: 'var(--feature-bg)', color: 'var(--feature-fg)', borderRadius: 14, padding: 16,
          display: 'flex', gap: 12, alignItems: 'flex-start',
        }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--stamp)', flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ico.sparkle/></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontFamily: 'var(--display)', fontStyle: 'italic', lineHeight: 1.4 }}>
              "Since you liked <strong style={{ fontStyle: 'normal' }}>Project Hail Mary</strong>, you may enjoy <strong style={{ fontStyle: 'normal' }}>A Brief History of Time</strong>."
            </div>
            <div style={{ fontSize: 11, color: 'var(--feature-sub)', marginTop: 6 }}>Recommended by Athenæum AI</div>
          </div>
        </div>
      </div>

      {/* Recommended grid */}
      <div>
        <div style={{ padding: '0 20px', marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <h3 className="display" style={{ fontSize: 18, margin: 0 }}>For you</h3>
          <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>Swipe →</span>
        </div>
        <HScroller>
          {BOOKS.slice(8, 14).map(b => (
            <button key={b.id} onClick={() => onOpen(b.id)} style={{
              flex: '0 0 auto', width: 148,
              background: 'transparent', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left',
              scrollSnapAlign: 'start',
            }}>
              <Cover book={b} w={148} h={222}/>
              <div style={{ fontSize: 12.5, fontWeight: 500, marginTop: 10, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{b.title}</div>
              <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{b.author}</div>
            </button>
          ))}
        </HScroller>
      </div>
    </div>
  );
}

// Horizontal scroller — touch swipe + scroll-snap + mouse-drag fallback
function HScroller({ children }) {
  const ref = React.useRef(null);
  const drag = React.useRef({ active: false, startX: 0, startScroll: 0, moved: 0 });

  const onMouseDown = (e) => {
    const el = ref.current;
    if (!el) return;
    drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: 0 };
    el.style.cursor = 'grabbing';
    el.style.scrollBehavior = 'auto';
    el.style.scrollSnapType = 'none';
  };
  const onMouseMove = (e) => {
    if (!drag.current.active || !ref.current) return;
    const dx = e.clientX - drag.current.startX;
    drag.current.moved = Math.abs(dx);
    ref.current.scrollLeft = drag.current.startScroll - dx;
  };
  const stop = () => {
    if (!drag.current.active || !ref.current) return;
    drag.current.active = false;
    ref.current.style.cursor = 'grab';
    ref.current.style.scrollBehavior = '';
    ref.current.style.scrollSnapType = '';
  };
  // Cancel click after a drag so you don't open a book by accident
  const onClickCapture = (e) => {
    if (drag.current.moved > 6) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = 0;
    }
  };

  return (
    <div
      ref={ref}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={stop}
      onMouseLeave={stop}
      onClickCapture={onClickCapture}
      style={{
        display: 'flex', gap: 12,
        overflowX: 'auto', overflowY: 'hidden',
        padding: '0 20px 12px',
        scrollbarWidth: 'none',
        WebkitOverflowScrolling: 'touch',
        scrollSnapType: 'x mandatory',
        scrollPaddingLeft: 20,
        cursor: 'grab',
        userSelect: 'none',
      }}
    >
      {children}
    </div>
  );
}

function MM_Shelf({ onOpen }) {
  return (
    <div style={{ padding: '12px 20px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Fine alert */}
      <div style={{
        padding: 14, background: 'var(--stamp-tint)', borderRadius: 12,
        display: 'flex', gap: 12, alignItems: 'center',
      }}>
        <div style={{ color: 'var(--stamp)' }}><Ico.warn/></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>$4.00 unpaid fine</div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-2)', marginTop: 2 }}>Borrowing paused until resolved</div>
        </div>
        <button style={{
          padding: '8px 14px', borderRadius: 999, background: 'var(--stamp)',
          color: '#FFF', border: 0, fontSize: 12, fontWeight: 500, cursor: 'pointer',
        }}>Pay</button>
      </div>

      <SubHead title="Checked out" count={MY_BORROWS.length}/>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {MY_BORROWS.map(br => {
          const b = BookOf(br.bookId);
          const due = dueLabel(br.dueDate);
          return (
            <button key={br.id} onClick={() => onOpen(b.id)} style={{
              display: 'flex', gap: 12, alignItems: 'center',
              padding: 12, background: 'var(--card)', border: '1px solid var(--line)',
              borderRadius: 10, cursor: 'pointer', textAlign: 'left', color: 'inherit',
            }}>
              <Cover book={b} w={42} h={62}/>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>{b.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>{b.author}</div>
                <div style={{ marginTop: 6 }}><Pill tone={due.tone}>{due.text}</Pill></div>
              </div>
              <Ico.arrow style={{ color: 'var(--ink-3)' }}/>
            </button>
          );
        })}
      </div>

      {/* Pending pickup — \"Borrow Now\" requests waiting at the desk */}
      {MY_PENDING_BORROWS.length > 0 && (
        <>
          <SubHead title="Pending pickup" count={MY_PENDING_BORROWS.length}/>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {MY_PENDING_BORROWS.map(pb => {
              const b = BookOf(pb.bookId);
              if (!b) return null;
              return (
                <div key={pb.id} style={{
                  padding: 14, borderRadius: 12,
                  background: 'var(--ink)', color: 'var(--paper)',
                  display: 'flex', gap: 12, alignItems: 'center',
                  position: 'relative', overflow: 'hidden',
                }}>
                  <Cover book={b} w={42} h={62}/>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="eyebrow" style={{ color: '#E2B158' }}>
                      Awaiting pickup at desk
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 500, marginTop: 4 }}>{b.title}</div>
                    <div style={{ fontSize: 11, color: '#B8B0A0', marginTop: 3 }}>
                      {pb.branch} · expires May 16, 13:08
                    </div>
                  </div>
                  <span className="mono" style={{
                    padding: '3px 7px', borderRadius: 999,
                    background: 'var(--amber)', color: '#1A1714',
                    fontSize: 9.5, fontWeight: 600, letterSpacing: '0.04em',
                  }}>23h</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      <SubHead title="On hold" count={MY_RESERVATIONS.length}/>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {MY_RESERVATIONS.map(rs => {
          const b = BookOf(rs.bookId);
          const ready = rs.status === 'ReadyForPickup';
          return (
            <div key={rs.id} style={{
              padding: 12, borderRadius: 10,
              background: ready ? 'var(--forest)' : 'var(--card)',
              color: ready ? 'var(--paper)' : 'inherit',
              border: '1px solid ' + (ready ? 'var(--forest)' : 'var(--line)'),
              display: 'flex', gap: 12, alignItems: 'center',
            }}>
              <Cover book={b} w={42} h={62}/>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="eyebrow" style={{ color: ready ? '#A6BFB1' : 'var(--ink-3)' }}>
                  {ready ? '★ Ready for pickup' : `In queue · #${rs.queueNumber}`}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 500, marginTop: 4 }}>{b.title}</div>
                <div style={{ fontSize: 11.5, opacity: 0.7, marginTop: 2 }}>
                  {ready ? 'Pick up by May 16' : `Est. wait ${rs.queueNumber * 5}d`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubHead({ title, count }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
      <h3 className="display" style={{ fontSize: 20, margin: 0 }}>{title}</h3>
      {count !== undefined && <span className="mono" style={{ fontSize: 12, color: 'var(--ink-3)' }}>{count}</span>}
    </div>
  );
}

function MM_Search({ onOpen }) {
  const [q, setQ] = React.useState('');
  const results = BOOKS.filter(b => !q.trim() || b.title.toLowerCase().includes(q.toLowerCase()) || b.author.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  return (
    <div style={{ padding: '4px 20px 24px' }}>
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
          <Ico.search/>
        </div>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Title, author, ISBN…" style={{
          width: '100%', height: 44, padding: '0 14px 0 44px', borderRadius: 12,
          border: '1px solid var(--line)', background: 'var(--card)', color: 'var(--ink)',
          fontFamily: 'inherit', fontSize: 14, outline: 'none',
        }}/>
      </div>

      {!q && (
        <>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Trending</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
            {['Sci-fi', 'New arrivals', 'Staff picks', 'Award winners', 'Quick reads', 'Cookbooks'].map(t => (
              <span key={t} style={{
                padding: '7px 12px', borderRadius: 999, background: 'var(--card)',
                border: '1px solid var(--line)', fontSize: 12.5, color: 'var(--ink-2)',
              }}>{t}</span>
            ))}
          </div>
        </>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {results.map(b => (
          <button key={b.id} onClick={() => onOpen(b.id)} style={{
            display: 'flex', gap: 12, alignItems: 'center',
            background: 'transparent', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left',
          }}>
            <Cover book={b} w={40} h={60}/>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500 }}>{b.title}</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>{b.author} · {b.year}</div>
              <div style={{ marginTop: 6 }}><Pill tone={b.available > 0 ? 'available' : 'borrowed'}>
                {b.available > 0 ? `${b.available} available` : 'Borrowed'}
              </Pill></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function MM_Detail({ bookId, onBack }) {
  const b = BookOf(bookId);
  const [borrowed, setBorrowed] = React.useState(false);
  const [reserved, setReserved] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  // Inline confirm states — mirror the desktop pattern (tap → confirm → commit)
  const [confirming, setConfirming] = React.useState(null); // null | 'borrow' | 'reserve' | 'cancelReserve' | 'cancelPending'
  const [busy, setBusy] = React.useState(false);
  const [toast, setToast] = React.useState(null);
  const flash = (text) => { setToast(text); setTimeout(() => setToast(null), 1800); };

  // Primary action — tap once to start confirming, tap again to commit
  const handlePrimary = () => {
    if (busy) return;
    // 1. Active pending pickup → cancel flow
    if (pending) {
      if (confirming !== 'cancelPending') { setConfirming('cancelPending'); return; }
      setBusy(true);
      setTimeout(() => { setPending(false); setConfirming(null); setBusy(false); flash('Pickup request cancelled'); }, 500);
      return;
    }
    // 2. Available + not borrowing → Borrow Now flow
    if (b.available) {
      if (confirming !== 'borrow') { setConfirming('borrow'); return; }
      setBusy(true);
      setTimeout(() => { setPending(true); setConfirming(null); setBusy(false); flash('Request sent · pick up within 24h'); }, 600);
      return;
    }
    // 3. Unavailable → Reserve / Cancel reserve flow
    if (reserved) {
      if (confirming !== 'cancelReserve') { setConfirming('cancelReserve'); return; }
      setBusy(true);
      setTimeout(() => { setReserved(false); setConfirming(null); setBusy(false); flash('Hold cancelled'); }, 500);
      return;
    }
    if (confirming !== 'reserve') { setConfirming('reserve'); return; }
    setBusy(true);
    setTimeout(() => { setReserved(true); setConfirming(null); setBusy(false); flash(`Reserved · you're in queue`); }, 600);
  };
  const dismissConfirm = () => setConfirming(null);
  const primaryDone = false; // we now show in-flight states explicitly via banners/badges below
  return (
    <div style={{ position: 'relative' }}>
      {toast && (
        <div style={{
          position: 'fixed', top: 70, left: '50%', transform: 'translateX(-50%)', zIndex: 60,
          padding: '8px 14px', borderRadius: 999, background: 'var(--ink)', color: '#FFF',
          fontSize: 12, fontWeight: 500, boxShadow: '0 8px 20px rgba(0,0,0,.20)',
          animation: 'pillIn 200ms var(--ease-out) both',
        }}>{toast}</div>
      )}
      {/* Top bar — clean, paper bg, prominent back button */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 5,
        padding: '52px 16px 12px',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--line)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <button onClick={onBack} style={{
          height: 38, padding: '0 14px 0 10px',
          display: 'inline-flex', alignItems: 'center', gap: 6,
          borderRadius: 999,
          border: '1px solid var(--line-strong)',
          background: 'var(--card)', color: 'var(--ink)',
          fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
          boxShadow: '0 1px 2px rgba(0,0,0,.04)',
          transition: 'background-color 180ms var(--ease-out), border-color 180ms var(--ease-out)',
        }}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path d="M12 4L6 10l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back
        </button>
        <div style={{ flex: 1 }}/>
        <button title="Bookmark" style={iconCircleBtn}>
          <Ico.bookmark/>
        </button>
        <button title="Share" style={iconCircleBtn}>
          <Ico.send/>
        </button>
      </div>

      {/* Hero — paper background, single accent stripe from cover palette */}
      <div style={{
        background: 'var(--surface)',
        padding: '24px 20px 28px',
        position: 'relative',
      }}>
        {/* Subtle accent stripe */}
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 4, height: '100%',
          background: b.palette[0],
        }}/>

        <div style={{ display: 'flex', gap: 18, alignItems: 'flex-end' }}>
          <div style={{
            filter: 'drop-shadow(0 10px 24px rgba(0,0,0,.12)) drop-shadow(0 2px 6px rgba(0,0,0,.06))',
          }}>
            <Cover book={b} w={120} h={180}/>
          </div>
          <div style={{ flex: 1, paddingBottom: 4, minWidth: 0 }}>
            <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>{b.category}</div>
            <div style={{
              fontFamily: 'var(--display)', fontSize: 24, lineHeight: 1.05,
              marginTop: 6, color: 'var(--ink)',
            }}>{b.title}</div>
            <div style={{
              fontFamily: 'var(--display)', fontStyle: 'italic', fontSize: 15,
              color: 'var(--ink-2)', marginTop: 4,
            }}>{b.author}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Stats row */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          padding: '14px 0',
          borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)',
        }}>
          <Stat3 label="Rating" value={`★ ${b.rating}`}/>
          <Stat3 label="Pages" value={b.pages}/>
          <Stat3 label="Year" value={b.year}/>
          <Stat3 label="Copies" value={`${b.available}/${b.copies}`}/>
        </div>

        <p style={{
          fontFamily: 'var(--display)', fontSize: 17, lineHeight: 1.45, margin: 0,
          color: 'var(--ink-2)',
        }}>{b.summary}</p>

        {/* Primary action button — single button that switches between Borrow Now (available)
            and Reserve (queue-based hold; unavailable). Both flows use a tap-to-confirm pattern. */}
        <button
          onClick={handlePrimary}
          disabled={busy}
          style={{
            padding: '14px 16px', borderRadius: 12,
            border: pending && !confirming ? '1px solid var(--amber)'
                  : reserved && !confirming ? '1px solid var(--stamp)'
                  : 0,
            background: confirming === 'cancelPending' || confirming === 'cancelReserve'
                          ? 'var(--stamp)'
                      : confirming === 'borrow' || confirming === 'reserve'
                          ? 'var(--moss)'
                      : pending  ? 'var(--amber-tint)'
                      : reserved ? 'var(--stamp-tint)'
                      : (b.available ? 'var(--ink)' : 'var(--stamp)'),
            color: confirming === 'cancelPending' || confirming === 'cancelReserve' ? '#FFF'
                 : confirming === 'borrow' || confirming === 'reserve'             ? '#FFF'
                 : pending  ? 'var(--amber)'
                 : reserved ? 'var(--stamp)'
                 : (b.available ? 'var(--paper)' : '#FFF'),
            fontSize: 14, fontWeight: 500,
            cursor: busy ? 'default' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'background-color 200ms var(--ease-out), border-color 200ms var(--ease-out)',
          }}>
          {busy
            ? <>
                <svg width="14" height="14" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity=".25"/>
                  <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
                </svg> Processing…
              </>
            : confirming === 'borrow'         ? <><Ico.check/> Confirm pickup request</>
            : confirming === 'reserve'        ? <><Ico.check/> Confirm · Place hold</>
            : confirming === 'cancelPending'  ? <><Ico.warn/> Tap again to cancel pickup</>
            : confirming === 'cancelReserve'  ? <><Ico.warn/> Tap again to cancel hold</>
            : pending                          ? <><Ico.clock/> Cancel pickup request</>
            : reserved                         ? <><Ico.bookmarkFill/> Reserved · tap to cancel</>
            : b.available                      ? <><Ico.book/> Borrow now</>
            :                                    <><Ico.bookmark/> Place on hold</>}
        </button>

        {/* Inline explainers — mirror the desktop confirm modal's reasoning */}
        {confirming === 'borrow' && (
          <ConfirmHint
            tone="amber"
            text={<>We'll reserve a copy at <strong style={{ color: 'var(--ink)' }}>Central Branch</strong>. Bring your card to the desk within 24h and a librarian will approve the loan.</>}
            onCancel={dismissConfirm}
          />
        )}
        {confirming === 'reserve' && (
          <ConfirmHint
            tone="amber"
            text={<>You'll join the queue. When it's your turn, the book moves to a hold shelf and you'll have <strong style={{ color: 'var(--ink)' }}>24h</strong> to pick it up.</>}
            onCancel={dismissConfirm}
          />
        )}
        {confirming === 'cancelPending' && (
          <ConfirmHint
            tone="stamp"
            text={<>Cancelling releases the held copy back to the catalog. Tap the red button to confirm.</>}
            onCancel={dismissConfirm}
          />
        )}
        {confirming === 'cancelReserve' && (
          <ConfirmHint
            tone="stamp"
            text={<>You'll lose your place in the queue. Tap the red button to confirm.</>}
            onCancel={dismissConfirm}
          />
        )}

        {pending && (
          <div style={{
            padding: 16, borderRadius: 12,
            background: 'var(--ink)', color: 'var(--paper)',
            marginTop: -10,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{
                width: 28, height: 28, borderRadius: 8,
                background: 'var(--amber-tint)', color: 'var(--amber)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Ico.clock/></span>
              <div style={{ flex: 1 }}>
                <div className="eyebrow" style={{ color: '#A39A8A' }}>Pending pickup</div>
                <div style={{ fontSize: 13.5, fontWeight: 500, marginTop: 2 }}>
                  Central Branch · expires May 16, 13:08
                </div>
              </div>
              <span className="mono" style={{
                padding: '3px 8px', borderRadius: 999,
                background: 'var(--amber)', color: '#1A1714',
                fontSize: 10, fontWeight: 600, letterSpacing: '0.04em',
              }}>23h LEFT</span>
            </div>
            <ol style={{
              margin: 0, padding: 0, listStyle: 'none',
              display: 'flex', flexDirection: 'column', gap: 8,
              fontSize: 12.5, lineHeight: 1.4,
            }}>
              <MMStep n={1} text="Request sent" done/>
              <MMStep n={2} text="Walk into Central Branch with your card" active/>
              <MMStep n={3} text="Librarian scans card + book, approves loan"/>
              <MMStep n={4} text="14-day borrow period starts"/>
            </ol>
          </div>
        )}

        {b.available === 0 && (
          <div style={{ padding: 14, background: 'var(--inset)', borderRadius: 12 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Reservation queue</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {[1,2,3,4,5].map(n => (
                <div key={n} style={{
                  flex: 1, padding: '10px 0', textAlign: 'center', borderRadius: 6,
                  background: n <= 3 ? 'var(--ink)' : n === 4 ? 'var(--stamp)' : 'var(--card)',
                  color: n <= 4 ? 'var(--paper)' : 'var(--ink-3)',
                  fontFamily: 'var(--mono)', fontSize: 11.5, fontWeight: 500,
                }}>{n === 4 ? 'YOU' : '#' + n}</div>
              ))}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 8 }}>Est. wait · 12–18 days</div>
          </div>
        )}
      </div>
    </div>
  );
}

const iconCircleBtn = {
  width: 38, height: 38, borderRadius: '50%',
  border: '1px solid var(--line)',
  background: 'var(--card)', color: 'var(--ink-2)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer',
  transition: 'background-color 180ms var(--ease-out)',
};

function Stat3({ label, value }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div className="eyebrow">{label}</div>
      <div style={{ fontFamily: 'var(--display)', fontSize: 18, marginTop: 4 }}>{value}</div>
    </div>
  );
}

// Inline confirm hint — shown between primary button taps to explain consequences
function ConfirmHint({ tone = 'amber', text, onCancel }) {
  const fg = tone === 'stamp' ? 'var(--stamp)' : 'var(--amber)';
  const bg = tone === 'stamp' ? 'var(--stamp-tint)' : 'var(--inset)';
  return (
    <div style={{
      padding: '12px 14px', borderRadius: 10,
      background: bg,
      fontSize: 12.5, color: 'var(--ink-2)',
      lineHeight: 1.5, display: 'flex', gap: 10, marginTop: -10,
      animation: 'pillIn 200ms var(--ease-out) both',
    }}>
      <span style={{ color: fg, flexShrink: 0, marginTop: 1 }}><Ico.warn/></span>
      <div style={{ flex: 1 }}>{text}</div>
      <button onClick={onCancel} style={{
        background: 'transparent', border: 0, padding: 0,
        color: 'var(--ink-3)', fontSize: 11.5, fontWeight: 500,
        cursor: 'pointer', whiteSpace: 'nowrap',
        textDecoration: 'underline', textUnderlineOffset: 2,
      }}>Not now</button>
    </div>
  );
}

// Mobile pickup-step row (compact, used inside the dark pending-pickup banner)
function MMStep({ n, text, done, active }) {
  const fg = done ? 'var(--moss)' : active ? 'var(--amber)' : '#A39A8A';
  const bg = done ? 'var(--moss-tint)' : active ? 'var(--amber-tint)' : 'rgba(255,255,255,0.05)';
  return (
    <li style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{
        width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
        background: bg, color: fg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 600,
      }}>{done ? <Ico.check/> : n}</span>
      <span style={{ color: done || active ? 'var(--paper)' : '#A39A8A' }}>{text}</span>
    </li>
  );
}

function MM_AI() {
  const [msgs, setMsgs] = React.useState([
    { role: 'assistant', text: 'Good afternoon, Eleanor. Project Hail Mary is 3 days overdue — would you like to renew it?' },
  ]);
  const [input, setInput] = React.useState('');
  const send = (t) => {
    const text = (t ?? input).trim();
    if (!text) return;
    setMsgs(m => [...m, { role: 'user', text }, { role: 'assistant', text: 'Drafted. Renewal added for one extra week, due May 22. Anything else?' }]);
    setInput('');
  };
  const empty = msgs.length <= 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, background: 'var(--paper)' }}>
      {/* AI eyebrow card */}
      <div style={{
        margin: '12px 20px 0',
        padding: '12px 14px',
        background: 'var(--feature-bg)', color: 'var(--feature-fg)',
        borderRadius: 12,
        display: 'flex', alignItems: 'center', gap: 10,
        flexShrink: 0,
      }}>
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: 'var(--stamp)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Ico.sparkle/>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Athenæum AI</div>
          <div className="mono" style={{ fontSize: 10.5, color: '#A89F8E', marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--moss)' }}/>
            online · member mode
          </div>
        </div>
      </div>

      {/* Messages — flex column, scroll inside */}
      <div className="athenaeum-scroll" style={{
        flex: 1, minHeight: 0, overflowY: 'auto',
        padding: '16px 20px 12px',
        display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        {msgs.map((m, i) => (
          <div key={i} style={{
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '86%',
          }}>
            <div style={{
              background: m.role === 'user' ? 'var(--ink)' : 'var(--card)',
              color: m.role === 'user' ? 'var(--paper)' : 'var(--ink)',
              border: m.role === 'user' ? '1px solid transparent' : '1px solid var(--line)',
              borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              padding: '10px 14px', fontSize: 13.5, lineHeight: 1.45,
            }}>{m.text}</div>
          </div>
        ))}
      </div>

      {/* Suggestions — only in empty state, above the input */}
      {empty && (
        <div style={{
          padding: '0 20px 12px',
          display: 'flex', gap: 8, flexWrap: 'wrap',
          flexShrink: 0,
        }}>
          {AI_SUGGESTIONS_MEMBER.slice(0,3).map((s,i) => (
            <button key={i} onClick={() => send(s)} style={{
              padding: '8px 12px', borderRadius: 999,
              border: '1px solid var(--line-strong)',
              background: 'var(--card)', color: 'var(--ink-2)',
              fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}>{s}</button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form onSubmit={e => { e.preventDefault(); send(); }} style={{
        padding: '12px 16px 14px',
        borderTop: '1px solid var(--line)',
        background: 'var(--surface)',
        display: 'flex', gap: 8, alignItems: 'center',
        flexShrink: 0,
      }}>
        <input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask anything…" style={{
          flex: 1, height: 42, padding: '0 16px', borderRadius: 999,
          border: '1px solid var(--line-strong)', background: 'var(--card)', color: 'var(--ink)',
          fontFamily: 'inherit', fontSize: 14, outline: 'none',
        }}/>
        <button type="submit" disabled={!input.trim()} style={{
          width: 42, height: 42, borderRadius: '50%', border: 0,
          background: input.trim() ? 'var(--ink)' : 'var(--inset)',
          color: input.trim() ? 'var(--paper)' : 'var(--ink-3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: input.trim() ? 'pointer' : 'not-allowed',
        }}><Ico.send/></button>
      </form>
    </div>
  );
}

function MM_Account() {
  return (
    <div style={{ padding: '4px 20px 24px' }}>
      <div style={{
        background: 'var(--feature-bg)', color: 'var(--feature-fg)', borderRadius: 14, padding: 20,
        position: 'relative', overflow: 'hidden', marginBottom: 20,
      }}>
        <div style={{ position: 'absolute', right: 14, top: 14, transform: 'rotate(6deg)' }}>
          <Stamp color="#E2B158" size={9}>member</Stamp>
        </div>
        <Avatar member={ME} size={56}/>
        <div style={{ fontSize: 18, fontWeight: 500, marginTop: 12 }}>{ME.name}</div>
        <div className="mono" style={{ fontSize: 12, color: 'var(--feature-sub)', marginTop: 2 }}>{ME.card}</div>
        <div style={{ display: 'flex', gap: 24, marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,.08)' }}>
          <MiniStat2 label="Books read" value="14"/>
          <MiniStat2 label="On time" value="92%"/>
          <MiniStat2 label="Since" value="2021"/>
        </div>
      </div>

      <div style={{
        background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12,
        overflow: 'hidden',
      }}>
        {[
          { label: 'Reading history', sub: '14 books · 2026' },
          { label: 'Notifications', sub: 'Email · Push' },
          { label: 'Saved searches', sub: '3 active' },
          { label: 'Help & contact', sub: 'Central branch' },
        ].map((row, i) => (
          <div key={i} style={{
            padding: '14px 16px',
            borderTop: i ? '1px solid var(--line)' : 0,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500 }}>{row.label}</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>{row.sub}</div>
            </div>
            <Ico.arrow style={{ color: 'var(--ink-3)' }}/>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniStat2({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 10.5, color: 'var(--feature-sub)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{label}</div>
      <div className="display num" style={{ fontSize: 22, marginTop: 4 }}>{value}</div>
    </div>
  );
}

Object.assign(window, { MobileMember });
