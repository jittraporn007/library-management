// Mobile Librarian — full-feature parity with desktop
// Screens: home, scan (real barcode), return, holds, overdue, catalog, member, ai

function MobileLibrarian() {
  const [screen, setScreen] = React.useState('home');
  const [aiOpen, setAiOpen] = React.useState(false);
  const [bookId, setBookId] = React.useState(null);

  return (
    <IOSDevice title="Athenæum · Staff" dark>
      <div className="athenaeum theme-dark mobile-touch" style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        background: 'var(--paper)', position: 'relative',
      }}>
        <div key={screen + (bookId || '')} className="mobile-screen" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {screen === 'home' && <ML_Home onGo={setScreen} onOpenAI={() => setAiOpen(true)}/>}
          {screen === 'scan' && <ML_Scan onBack={() => setScreen('home')} onDone={() => setScreen('return')}/>}
          {screen === 'return' && <ML_Return onBack={() => setScreen('home')}/>}
          {screen === 'holds' && <ML_Holds onBack={() => setScreen('home')}/>}
          {screen === 'overdue' && <ML_Overdue onBack={() => setScreen('home')}/>}
          {screen === 'catalog' && (
            bookId
              ? <ML_BookDetail bookId={bookId} onBack={() => setBookId(null)}/>
              : <ML_Catalog onBack={() => setScreen('home')} onOpenBook={setBookId}/>
          )}
          {screen === 'member' && <ML_Member onBack={() => setScreen('home')}/>}
        </div>
        <AIPanel open={aiOpen} setOpen={setAiOpen} context="librarian"/>
      </div>
    </IOSDevice>
  );
}

function ML_TopBar({ title, onBack, action }) {
  return (
    <div style={{
      padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12,
      borderBottom: '1px solid var(--line)', background: 'var(--surface)',
    }}>
      {onBack ? (
        <button onClick={onBack} style={{
          height: 36, padding: '0 14px 0 10px',
          display: 'inline-flex', alignItems: 'center', gap: 6,
          borderRadius: 999, background: 'var(--card)', color: 'var(--ink)',
          border: '1px solid var(--line-strong)',
          fontSize: 13, fontWeight: 600, cursor: 'pointer',
        }}>
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
            <path d="M12 4L6 10l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back
        </button>
      ) : <div style={{ width: 36, height: 36 }}/>}
      <h2 className="display" style={{ flex: 1, fontSize: 17, margin: 0, textAlign: 'center', fontWeight: 600 }}>{title}</h2>
      {action || <div style={{ width: 70 }}/>}
    </div>
  );
}

function ML_Home({ onGo, onOpenAI }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      <header style={{ padding: '16px 20px 12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="eyebrow">Friday · May 15</div>
            <h1 className="display" style={{ fontSize: 24, margin: '4px 0 0', lineHeight: 1.1 }}>Circulation</h1>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onOpenAI} title="Ask AI" style={{
              width: 40, height: 40, borderRadius: '50%', border: '1px solid var(--line)',
              background: 'var(--card)', color: 'var(--ink)', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}><Ico.sparkle/></button>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#5C2018', color: 'var(--paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 500 }}>HK</div>
          </div>
        </div>
      </header>

      <div style={{ padding: '0 20px 20px' }}>
        {/* Today summary — bigger */}
        <div style={{
          background: 'var(--card)', border: '1px solid var(--line)',
          borderRadius: 14, padding: 16, marginBottom: 14,
        }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Today so far</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6 }}>
            <Tile value="247" label="Borrows" color="var(--amber)"/>
            <Tile value="184" label="Returns" color="var(--moss)"/>
            <Tile value="14"  label="Overdue" color="var(--stamp)"/>
            <Tile value="32"  label="Holds" color="var(--plum)"/>
          </div>
        </div>

        {/* Primary actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
          <BigAction icon={Ico.scan} label="Check out" sub="Scan member + books" tone="ink" onClick={() => onGo('scan')}/>
          <BigAction icon={Ico.inbox} label="Return" sub="Scan returned books" tone="stamp" onClick={() => onGo('return')}/>
        </div>

        {/* Secondary grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
          <SmallAction icon={Ico.book} label="Catalog" sub={`${BOOKS.length} titles`} onClick={() => onGo('catalog')}/>
          <SmallAction icon={Ico.warn} label="Overdue" sub={`${OVERDUE.length} items · $73`} tone="warn" onClick={() => onGo('overdue')}/>
        </div>

        <button onClick={() => onGo('holds')} style={{
          width: '100%', textAlign: 'left',
          background: 'var(--forest)', color: 'var(--paper)',
          borderRadius: 14, padding: 14, border: 0, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Ico.bell/></div>
          <div style={{ flex: 1 }}>
            <div className="eyebrow" style={{ color: '#A6BFB1' }}>★ 3 holds ready</div>
            <div style={{ fontSize: 14, fontWeight: 500, marginTop: 2 }}>Pull from shelves</div>
          </div>
          <Ico.arrow/>
        </button>

        <button onClick={() => onGo('member')} style={{
          width: '100%', textAlign: 'left',
          background: 'var(--card)', border: '1px solid var(--line)',
          borderRadius: 14, padding: 14, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 14, color: 'inherit',
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%', background: 'var(--inset)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)',
          }}><Ico.user/></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Member lookup</div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>Search or scan member card</div>
          </div>
          <Ico.arrow style={{ color: 'var(--ink-3)' }}/>
        </button>
      </div>

      {/* Live activity */}
      <div style={{ padding: '0 20px 24px' }}>
        <h3 className="display" style={{ fontSize: 16, margin: '0 0 10px' }}>Recent activity</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { t: '14:23', kind: 'borrow', text: 'Marcus C. · checked out 1 book' },
            { t: '14:19', kind: 'return', text: 'Saoirse W. · returned Sapiens' },
            { t: '14:11', kind: 'ready', text: 'Hold ready · Educated' },
            { t: '14:02', kind: 'overdue', text: 'Project Hail Mary · 6d overdue' },
          ].map((e, i) => {
            const dot = e.kind === 'borrow' ? 'var(--amber)' : e.kind === 'return' ? 'var(--moss)' : e.kind === 'overdue' ? 'var(--stamp)' : 'var(--forest)';
            return (
              <div key={i} style={{
                padding: '10px 12px', background: 'var(--card)', borderRadius: 10,
                border: '1px solid var(--line)',
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: dot }}/>
                <div style={{ flex: 1, fontSize: 12.5 }}>{e.text}</div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>{e.t}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Tile({ value, label, color }) {
  return (
    <div style={{ padding: 8, background: 'var(--inset)', borderRadius: 10, textAlign: 'center' }}>
      <div className="display num" style={{ fontSize: 20, color: 'var(--ink)' }}>{value}</div>
      <div style={{ fontSize: 9.5, color, marginTop: 2, fontWeight: 600 }}>{label}</div>
    </div>
  );
}

function BigAction({ icon: Icon, label, sub, tone, onClick }) {
  const s = { ink:   { bg: 'var(--ink)',   fg: 'var(--paper)', i: 'rgba(255,255,255,.12)' },
              stamp: { bg: 'var(--stamp)', fg: '#FFF',         i: 'rgba(255,255,255,.18)' } }[tone];
  return (
    <button onClick={onClick} style={{
      background: s.bg, color: s.fg, border: 0, borderRadius: 14, padding: 14,
      textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12,
      minHeight: 120,
    }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: s.i, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon/></div>
      <div>
        <div style={{ fontSize: 15, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 11.5, opacity: 0.75, marginTop: 2 }}>{sub}</div>
      </div>
    </button>
  );
}

function SmallAction({ icon: Icon, label, sub, tone, onClick }) {
  const warn = tone === 'warn';
  return (
    <button onClick={onClick} style={{
      background: 'var(--card)', color: 'var(--ink)', border: '1px solid ' + (warn ? 'var(--stamp-tint)' : 'var(--line)'),
      borderRadius: 14, padding: 14, textAlign: 'left', cursor: 'pointer',
      display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <div style={{
        width: 34, height: 34, borderRadius: 8,
        background: warn ? 'var(--stamp-tint)' : 'var(--inset)',
        color: warn ? 'var(--stamp)' : 'var(--ink-2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}><Icon/></div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{sub}</div>
      </div>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// SCAN — real barcode input (parity with desktop circulation)
// ─────────────────────────────────────────────────────────────
function ML_Scan({ onBack, onDone }) {
  const [memberQuery, setMemberQuery] = React.useState('');
  const [memberId, setMemberId] = React.useState('m02');
  const [barcode, setBarcode] = React.useState('');
  const [scanned, setScanned] = React.useState([{ bookId: 'b03', barcode: 'AB-29104' }]);
  const [error, setError] = React.useState('');
  const [toast, setToast] = React.useState(null);
  const inputRef = React.useRef(null);
  const member = MemberOf(memberId);

  React.useEffect(() => { const t = setTimeout(() => inputRef.current?.focus(), 100); return () => clearTimeout(t); }, []);
  const flash = (text, tone = 'ok') => { setToast({ text, tone }); setTimeout(() => setToast(null), 1800); };

  const searchMember = (e) => {
    e.preventDefault();
    const q = memberQuery.trim().toLowerCase();
    if (!q) return;
    const m = MEMBERS.find(m => m.card.toLowerCase().includes(q) || m.name.toLowerCase().includes(q));
    if (m) { setMemberId(m.id); setMemberQuery(''); flash(`Loaded ${m.name}`); }
    else flash('No match', 'warn');
  };

  const addScan = (e) => {
    e.preventDefault();
    const code = barcode.trim().toUpperCase();
    if (!code) return;
    if (scanned.find(s => s.barcode === code)) { setError(`${code} already scanned`); flash('Duplicate', 'warn'); setBarcode(''); return; }
    const known = { 'AB-29104':'b03','AB-19223':'b08','AB-12042':'b05','AB-44521':'b11','AB-83012':'b07','AB-67120':'b06','AB-55512':'b02' };
    let bk;
    if (known[code]) bk = BookOf(known[code]);
    else bk = BOOKS.find(b => b.title.toLowerCase().includes(code.toLowerCase()) || b.author.toLowerCase().includes(code.toLowerCase()));
    if (!bk && /^[A-Z]{2}-\d{5}$/.test(code)) bk = BOOKS[parseInt(code.slice(-5)) % BOOKS.length];
    if (!bk) { setError(`Unknown ${code}`); flash('Unknown', 'warn'); setBarcode(''); return; }
    setError(''); setBarcode('');
    setScanned(prev => [...prev, { bookId: bk.id, barcode: code }]);
    flash(`Added ${bk.title}`);
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <ML_TopBar title="Check out" onBack={onBack}/>

      {toast && (
        <div style={{
          position: 'absolute', top: 60, left: '50%', transform: 'translateX(-50%)', zIndex: 20,
          padding: '8px 14px', borderRadius: 999,
          background: toast.tone === 'warn' ? 'var(--stamp)' : 'var(--ink)', color: '#FFF',
          fontSize: 12, fontWeight: 500, boxShadow: '0 8px 20px rgba(0,0,0,.20)',
          animation: 'pillIn 200ms var(--ease-out) both',
        }}>{toast.text}</div>
      )}

      <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px' }}>
        {/* Member */}
        <div className="eyebrow" style={{ marginBottom: 8 }}>1. Member</div>
        <form onSubmit={searchMember} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <input
            value={memberQuery} onChange={e => setMemberQuery(e.target.value)}
            placeholder={member.card}
            style={{
              flex: 1, height: 40, padding: '0 14px', borderRadius: 8,
              background: 'var(--card)', border: '1px solid var(--line)', color: 'var(--ink)',
              fontFamily: 'var(--mono)', fontSize: 13, outline: 'none',
            }}/>
          <button type="submit" style={{
            padding: '0 14px', height: 40, borderRadius: 8, border: 0,
            background: 'var(--ink)', color: 'var(--paper)', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
          }}>Search</button>
        </form>
        <div style={{
          padding: 12, background: 'var(--feature-bg)', color: 'var(--feature-fg)',
          borderRadius: 10, display: 'flex', gap: 12, alignItems: 'center', marginBottom: 18,
        }}>
          <Avatar member={member} size={36}/>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{member.name}</div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--feature-sub)' }}>{member.card}</div>
          </div>
          <span style={{ fontSize: 11, color: 'var(--feature-sub)' }}>3/5</span>
        </div>

        {/* Barcode input */}
        <div className="eyebrow" style={{ marginBottom: 8 }}>2. Scan books</div>
        <form onSubmit={addScan} style={{
          border: '1.5px dashed ' + (error ? 'var(--stamp)' : 'var(--line-strong)'),
          borderRadius: 10, padding: 12, background: 'var(--inset)',
          display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8, background: 'var(--card)',
            border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--ink-2)', flexShrink: 0,
          }}><Ico.scan/></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <input
              ref={inputRef} value={barcode}
              onChange={e => { setBarcode(e.target.value); setError(''); }}
              placeholder="Type or scan barcode"
              style={{
                width: '100%', height: 24, padding: 0, border: 0, background: 'transparent',
                color: 'var(--ink)', fontSize: 14, fontFamily: 'var(--mono)', outline: 'none',
              }}/>
            <div style={{ fontSize: 10.5, color: error ? 'var(--stamp)' : 'var(--ink-3)', marginTop: 2 }}>
              {error || 'Press Enter to add'}
            </div>
          </div>
          <button type="submit" disabled={!barcode.trim()} style={{
            height: 36, padding: '0 12px', borderRadius: 8, border: 0,
            background: barcode.trim() ? 'var(--ink)' : 'var(--line-strong)',
            color: barcode.trim() ? 'var(--paper)' : 'var(--ink-3)',
            fontSize: 12, fontWeight: 500, cursor: barcode.trim() ? 'pointer' : 'not-allowed',
          }}>Add</button>
        </form>

        {/* Quick chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {['AB-67120','AB-83012','clean code'].map(c => (
            <button key={c} onClick={() => { setBarcode(c); inputRef.current?.focus(); }} style={{
              padding: '4px 8px', borderRadius: 999, fontSize: 10.5,
              border: '1px solid var(--line)', background: 'var(--surface)',
              color: 'var(--ink-3)', cursor: 'pointer', fontFamily: 'var(--mono)',
            }}>{c}</button>
          ))}
        </div>

        {/* Scanned list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {scanned.length === 0 ? (
            <div style={{ padding: 18, textAlign: 'center', color: 'var(--ink-3)', fontSize: 12.5, border: '1px dashed var(--line)', borderRadius: 8 }}>
              No books scanned yet
            </div>
          ) : scanned.map((s, i) => {
            const b = BookOf(s.bookId);
            return (
              <div key={`${s.barcode}-${i}`} style={{
                display: 'grid', gridTemplateColumns: '32px 1fr 24px', gap: 10, alignItems: 'center',
                padding: 10, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 8,
                animation: 'fadeUp 180ms var(--ease-out) both',
              }}>
                <Cover book={b} w={26} h={40}/>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
                  <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', marginTop: 1 }}>{s.barcode}</div>
                </div>
                <button onClick={() => setScanned(arr => arr.filter((_,j) => j!==i))} style={{
                  width: 24, height: 24, borderRadius: 4, border: 0, background: 'transparent',
                  color: 'var(--ink-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><Ico.close/></button>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ padding: 14, borderTop: '1px solid var(--line)', background: 'var(--surface)', display: 'flex', gap: 10 }}>
        <button onClick={() => setScanned([])} style={{
          flex: 1, padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)',
          background: 'var(--card)', color: 'var(--ink-2)', fontSize: 13, cursor: 'pointer',
        }}>Clear</button>
        <button onClick={onDone} disabled={scanned.length === 0} style={{
          flex: 2, padding: '12px 14px', borderRadius: 12, border: 0,
          background: scanned.length > 0 ? 'var(--ink)' : 'var(--line-strong)',
          color: scanned.length > 0 ? 'var(--paper)' : 'var(--ink-3)',
          fontSize: 13, fontWeight: 500, cursor: scanned.length > 0 ? 'pointer' : 'not-allowed',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}><Ico.check/> Confirm · {scanned.length}</button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CATALOG list — read-only browse + detail
// ─────────────────────────────────────────────────────────────
function ML_Catalog({ onBack, onOpenBook }) {
  const [q, setQ] = React.useState('');
  const [showNew, setShowNew] = React.useState(false);
  const [newForm, setNewForm] = React.useState({ title: '', author: '', isbn: '', category: 'Fiction', copies: 1 });
  const [toast, setToast] = React.useState(null);
  const flash = (t) => { setToast(t); setTimeout(() => setToast(null), 1800); };

  const list = BOOKS.filter(b => !q.trim() ||
    b.title.toLowerCase().includes(q.toLowerCase()) ||
    b.author.toLowerCase().includes(q.toLowerCase()));

  const handleNew = (e) => {
    e.preventDefault();
    if (!newForm.title || !newForm.author) return;
    flash(`"${newForm.title}" added to catalog`);
    setShowNew(false);
    setNewForm({ title: '', author: '', isbn: '', category: 'Fiction', copies: 1 });
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <ML_TopBar title="Catalog" onBack={onBack} action={
        <button onClick={() => setShowNew(true)} title="New title" style={{
          height: 36, padding: '0 12px', borderRadius: 999, border: 0,
          background: 'var(--ink)', color: 'var(--paper)',
          fontSize: 12, fontWeight: 600, cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 4,
        }}><Ico.plus/> New</button>
      }/>

      {toast && (
        <div style={{
          position: 'absolute', top: 56, left: '50%', transform: 'translateX(-50%)', zIndex: 30,
          padding: '8px 14px', borderRadius: 999,
          background: 'var(--ink)', color: '#FFF', fontSize: 12, fontWeight: 500,
          boxShadow: '0 8px 20px rgba(0,0,0,.20)',
          animation: 'pillIn 200ms var(--ease-out) both',
        }}>{toast}</div>
      )}

      <div style={{ padding: '12px 20px 8px' }}>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
            <Ico.search/>
          </span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Title, author, ISBN" style={{
            width: '100%', height: 40, padding: '0 14px 0 38px', borderRadius: 10,
            background: 'var(--card)', border: '1px solid var(--line)', color: 'var(--ink)',
            fontSize: 13, outline: 'none',
          }}/>
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 20px 20px' }}>
        <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em', marginBottom: 8 }}>
          {list.length} OF {BOOKS.length}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {list.slice(0, 12).map(b => {
            const tone = b.available > 0 ? 'available' : 'borrowed';
            return (
              <button key={b.id} onClick={() => onOpenBook(b.id)} style={{
                display: 'grid', gridTemplateColumns: '36px 1fr auto 14px', gap: 12,
                alignItems: 'center', padding: 10, borderRadius: 10,
                background: 'var(--card)', border: '1px solid var(--line)',
                textAlign: 'left', cursor: 'pointer', color: 'inherit',
              }}>
                <Cover book={b} w={28} h={42}/>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.author}</div>
                </div>
                <Pill tone={tone}>{b.available}/{b.copies}</Pill>
                <Ico.arrow style={{ color: 'var(--ink-3)' }}/>
              </button>
            );
          })}
        </div>
      </div>

      {/* New title sheet — fixed positioning relative to the iframe viewport
          so it's not clipped by the flex/overflow chain inside IOSDevice */}
      {showNew && (
        <>
          <div onClick={() => setShowNew(false)} style={{
            position: 'absolute', inset: 0, zIndex: 100,
            background: 'rgba(15,14,12,.55)',
            animation: 'fadeIn 200ms var(--ease-out) both',
          }}/>
          <div style={{
            position: 'absolute', left: 12, right: 12, top: 80, zIndex: 101,
            background: 'var(--surface)', border: '1px solid var(--line)',
            borderRadius: 16, padding: '20px',
            boxShadow: '0 24px 60px -20px rgba(0,0,0,0.4)',
            animation: 'fadeUp 260ms var(--ease-out) both',
            maxHeight: 'calc(100% - 100px)', overflow: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>Add to catalog</div>
                <h3 className="display" style={{ margin: '2px 0 0', fontSize: 20, fontWeight: 600 }}>New title</h3>
              </div>
              <button onClick={() => setShowNew(false)} style={{
                width: 32, height: 32, borderRadius: 8, border: 0, background: 'var(--inset)',
                color: 'var(--ink-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Ico.close/></button>
            </div>
            <form onSubmit={handleNew} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 11.5, color: 'var(--ink-2)', fontWeight: 600 }}>Title</span>
                <input autoFocus value={newForm.title} onChange={e => setNewForm(f=>({...f,title:e.target.value}))}
                  placeholder="e.g. Clean Architecture" style={mlInput}/>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 11.5, color: 'var(--ink-2)', fontWeight: 600 }}>Author</span>
                <input value={newForm.author} onChange={e => setNewForm(f=>({...f,author:e.target.value}))}
                  placeholder="Robert C. Martin" style={mlInput}/>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-2)', fontWeight: 600 }}>ISBN</span>
                  <input value={newForm.isbn} onChange={e => setNewForm(f=>({...f,isbn:e.target.value}))}
                    placeholder="978-…" style={mlInput}/>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-2)', fontWeight: 600 }}>Category</span>
                  <select value={newForm.category} onChange={e => setNewForm(f=>({...f,category:e.target.value}))}
                    style={mlInput}>
                    {['Fiction','Engineering','History','Memoir','Science','Sci-Fi'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button type="button" onClick={() => setShowNew(false)} style={{
                  flex: 1, height: 44, borderRadius: 10, border: '1px solid var(--line-strong)',
                  background: 'var(--card)', color: 'var(--ink-2)', fontSize: 13.5, fontWeight: 500, cursor: 'pointer',
                }}>Cancel</button>
                <button type="submit" disabled={!newForm.title || !newForm.author} style={{
                  flex: 2, height: 44, borderRadius: 10, border: 0,
                  background: (newForm.title && newForm.author) ? 'var(--ink)' : 'var(--line-strong)',
                  color: (newForm.title && newForm.author) ? 'var(--paper)' : 'var(--ink-3)',
                  fontSize: 14, fontWeight: 600, cursor: (newForm.title && newForm.author) ? 'pointer' : 'not-allowed',
                }}>Add to catalog</button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

const mlInput = {
  height: 40, padding: '0 14px', borderRadius: 8,
  background: 'var(--card)', border: '1px solid var(--line)', color: 'var(--ink)',
  fontSize: 13, outline: 'none', fontFamily: 'inherit',
};

function ML_BookDetail({ bookId, onBack }) {
  const b = BookOf(bookId);
  const copies = Array.from({ length: b.copies }).map((_, i) => ({
    id: `${b.id}-c${i+1}`,
    barcode: `${b.isbn?.replace(/[-\s]/g,'').slice(-6) || '000000'}-${String(i+1).padStart(2,'0')}`,
    status: i < b.available ? 'Available' : 'Borrowed',
    location: ['A-12','B-04','C-21','D-08','E-15'][i % 5],
  }));
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <ML_TopBar title="Title" onBack={onBack} action={
        <button style={{
          height: 36, padding: '0 12px', borderRadius: 999, border: '1px solid var(--line-strong)',
          background: 'var(--card)', color: 'var(--ink)', fontSize: 12, fontWeight: 500, cursor: 'pointer',
        }}>Edit</button>
      }/>
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px 20px' }}>
        <div style={{ display: 'flex', gap: 14 }}>
          <Cover book={b} w={88} h={132}/>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="eyebrow">{b.category} · {b.year}</div>
            <div style={{ fontFamily: 'var(--display)', fontSize: 18, fontWeight: 600, marginTop: 4, lineHeight: 1.2 }}>{b.title}</div>
            <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 4 }}>{b.author}</div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 6 }}>ISBN {b.isbn}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, margin: '18px 0' }}>
          <Tile value={`${b.available}/${b.copies}`} label="Avail" color="var(--moss)"/>
          <Tile value={b.pages} label="Pages" color="var(--ink-3)"/>
          <Tile value={'★ ' + b.rating} label="Rating" color="var(--amber)"/>
        </div>

        <h3 className="display" style={{ fontSize: 14, margin: '0 0 8px' }}>Physical copies · {copies.length}</h3>
        <div style={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
          {copies.map((c, i) => (
            <div key={c.id} style={{
              padding: '10px 12px', borderTop: i ? '1px solid var(--line)' : 0,
              display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'center',
            }}>
              <div style={{ minWidth: 0 }}>
                <div className="mono" style={{ fontSize: 11, fontWeight: 500 }}>{c.barcode}</div>
                <div style={{ fontSize: 10, color: 'var(--ink-3)', marginTop: 1 }}>Shelf {c.location}</div>
              </div>
              <Pill tone={c.status === 'Available' ? 'available' : 'borrowed'}>{c.status}</Pill>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// OVERDUE
// ─────────────────────────────────────────────────────────────
function ML_Overdue({ onBack }) {
  const total = OVERDUE.reduce((s, o) => s + o.fine, 0);
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <ML_TopBar title="Overdue & fines" onBack={onBack}/>
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px 20px' }}>
        <div style={{
          background: 'var(--stamp)', color: '#FFF', borderRadius: 14, padding: 16,
          marginBottom: 14, position: 'relative', overflow: 'hidden',
        }}>
          <div className="eyebrow" style={{ color: '#F4DDD8' }}>Accrued · today</div>
          <div className="display num" style={{ fontSize: 38, marginTop: 4, lineHeight: 1 }}>${total}.00</div>
          <div style={{ fontSize: 12, color: '#F4DDD8', marginTop: 6 }}>
            {OVERDUE.length} items · {new Set(OVERDUE.map(o=>o.memberId)).size} members
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {OVERDUE.map((o, i) => {
            const m = MemberOf(o.memberId);
            const b = BookOf(o.bookId);
            return (
              <div key={i} style={{
                background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10,
                padding: 12, display: 'flex', gap: 12, alignItems: 'center',
              }}>
                <Cover book={b} w={32} h={48}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{m?.name || o.memberId}</div>
                  <div style={{ marginTop: 6 }}>
                    <Pill tone="overdue">{o.days}d · ${o.fine}</Pill>
                  </div>
                </div>
                <button style={{
                  width: 32, height: 32, borderRadius: '50%', border: 0,
                  background: 'var(--ink)', color: 'var(--paper)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }} title="Remind"><Ico.send/></button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// RETURN (kept from prior)
// ─────────────────────────────────────────────────────────────
function ML_Return({ onBack }) {
  const [done, setDone] = React.useState(false);
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <ML_TopBar title="Return — confirm" onBack={onBack}/>
      <div style={{ padding: '20px', flex: 1, overflow: 'auto' }}>
        <div style={{
          background: 'var(--stamp)', color: '#FFF', borderRadius: 14, padding: 18,
          marginBottom: 18, position: 'relative', overflow: 'hidden',
        }}>
          <div className="eyebrow" style={{ color: '#F4DDD8' }}>Late fee due</div>
          <div className="display num" style={{ fontSize: 44, marginTop: 4, lineHeight: 1 }}>$14.00</div>
          <div style={{ fontSize: 12, color: '#F4DDD8', marginTop: 6 }}>14 days overdue · The Goldfinch</div>
        </div>

        <div className="eyebrow" style={{ marginBottom: 10 }}>Returning · 2 books</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          <ReturnRow bookId="b05" due="2026-05-20" fine={0}/>
          <ReturnRow bookId="b11" due="2026-05-01" fine={14}/>
        </div>

        <div style={{
          background: 'var(--forest-tint)', borderRadius: 12, padding: 14,
          display: 'flex', gap: 12, alignItems: 'center',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%', background: 'var(--forest)',
            color: 'var(--paper)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Ico.bell/></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--forest)' }}>1 hold queued</div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-2)', marginTop: 2 }}>Notify Marcus Chen</div>
          </div>
          <div style={{
            padding: '4px 8px', background: 'var(--forest)', color: 'var(--paper)',
            borderRadius: 999, fontSize: 11, fontWeight: 500,
          }}>auto</div>
        </div>

        {done && (
          <div style={{
            marginTop: 16, padding: 14, borderRadius: 10,
            background: 'var(--moss-tint)', color: 'var(--moss)',
            display: 'flex', gap: 10, alignItems: 'center',
          }}>
            <Ico.check/>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Returns logged · receipt sent</span>
          </div>
        )}
      </div>

      <div style={{ padding: 16, borderTop: '1px solid var(--line)', background: 'var(--surface)', display: 'flex', gap: 10 }}>
        <button style={{
          flex: 1, padding: '14px 16px', borderRadius: 12, border: '1px solid var(--line)',
          background: 'var(--card)', color: 'var(--ink-2)', fontSize: 14, cursor: 'pointer',
        }}>Waive fee</button>
        <button onClick={() => setDone(true)} style={{
          flex: 2, padding: '14px 16px', borderRadius: 12, border: 0,
          background: done ? 'var(--moss)' : 'var(--ink)', color: 'var(--paper)',
          fontSize: 14, fontWeight: 500, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}><Ico.check/> {done ? 'Confirmed' : 'Confirm return'}</button>
      </div>
    </div>
  );
}

function ReturnRow({ bookId, due, fine }) {
  const b = BookOf(bookId);
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '40px 1fr auto', gap: 12, alignItems: 'center',
      padding: 12, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10,
    }}>
      <Cover book={b} w={32} h={48}/>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
        <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>was due {due}</div>
      </div>
      {fine > 0 ? <Pill tone="overdue">+${fine}</Pill> : <Pill tone="ok">On time</Pill>}
    </div>
  );
}

function ML_Holds({ onBack }) {
  const [marked, setMarked] = React.useState(new Set());
  const holds = [
    { memberId: 'm01', bookId: 'b06', shelf: 'B-12', expires: '23h 12m' },
    { memberId: 'm02', bookId: 'b04', shelf: 'B-08', expires: '11h 04m', urgent: true },
    { memberId: 'm04', bookId: 'b02', shelf: 'B-21', expires: '1d 19h' },
  ];
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <ML_TopBar title="Holds ready" onBack={onBack}/>
      <div style={{ padding: '12px 20px 20px', flex: 1, overflow: 'auto' }}>
        <div style={{
          padding: 14, background: 'var(--forest)', color: 'var(--paper)', borderRadius: 12,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16,
        }}>
          <div>
            <div className="eyebrow" style={{ color: '#A6BFB1' }}>To pull from shelves</div>
            <div className="display" style={{ fontSize: 22, marginTop: 4 }}>{holds.length - marked.size} holds</div>
          </div>
          <button style={{
            padding: '8px 14px', background: 'rgba(255,255,255,.15)', border: 0,
            color: 'var(--paper)', borderRadius: 999, fontSize: 12, fontWeight: 500, cursor: 'pointer',
          }}>Print slips</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {holds.map((h, i) => {
            const m = MemberOf(h.memberId);
            const b = BookOf(h.bookId);
            const done = marked.has(i);
            return (
              <div key={i} style={{
                background: done ? 'var(--moss-tint)' : 'var(--card)',
                border: '1px solid ' + (done ? 'var(--moss)' : 'var(--line)'),
                borderRadius: 12, padding: 12, display: 'flex', gap: 12, alignItems: 'center',
                opacity: done ? 0.85 : 1,
              }}>
                <Cover book={b} w={40} h={60}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>For {m.name}</div>
                  <div style={{ marginTop: 6, display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className="mono" style={{
                      fontSize: 10.5, padding: '2px 6px', background: 'var(--inset)',
                      color: 'var(--ink-2)', borderRadius: 4, fontWeight: 500,
                    }}>shelf {h.shelf}</span>
                    <span style={{ fontSize: 10.5, color: h.urgent ? 'var(--stamp)' : 'var(--ink-3)', fontWeight: h.urgent ? 600 : 400 }}>
                      Expires {h.expires}
                    </span>
                  </div>
                </div>
                <button onClick={() => setMarked(s => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; })} style={{
                  width: 34, height: 34, borderRadius: '50%', border: 0,
                  background: done ? 'var(--moss)' : 'var(--ink)', color: 'var(--paper)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}><Ico.check/></button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ML_Member({ onBack }) {
  const [q, setQ] = React.useState('');
  const [memberId, setMemberId] = React.useState('m02');
  const m = MemberOf(memberId);
  const filtered = q.trim() ? MEMBERS.filter(mb => mb.name.toLowerCase().includes(q.toLowerCase()) || mb.card.toLowerCase().includes(q.toLowerCase())) : [];

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      <ML_TopBar title="Member" onBack={onBack}/>
      <div style={{ padding: '12px 20px 0' }}>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
            <Ico.search/>
          </span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or card" style={{
            width: '100%', height: 40, padding: '0 14px 0 38px', borderRadius: 10,
            background: 'var(--card)', border: '1px solid var(--line)', color: 'var(--ink)',
            fontSize: 13, outline: 'none',
          }}/>
        </div>
        {filtered.length > 0 && (
          <div style={{ marginTop: 8, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
            {filtered.slice(0,5).map(mb => (
              <button key={mb.id} onClick={() => { setMemberId(mb.id); setQ(''); }} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: 10,
                background: 'transparent', border: 0, cursor: 'pointer', textAlign: 'left',
                borderBottom: '1px solid var(--line)',
              }}>
                <Avatar member={mb} size={30}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{mb.name}</div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>{mb.card}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{
        margin: '16px 20px 12px', background: 'var(--feature-bg)', color: 'var(--feature-fg)', borderRadius: 14,
        padding: 18, display: 'flex', gap: 14, alignItems: 'center',
      }}>
        <Avatar member={m} size={56}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 500 }}>{m.name}</div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--feature-sub)', marginTop: 2 }}>{m.card}</div>
        </div>
      </div>

      <div style={{ padding: '0 20px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 16 }}>
          <Tile value="3/5" label="Borrowed" color="var(--amber)"/>
          <Tile value="1"   label="Holds" color="var(--plum)"/>
          <Tile value="$6"  label="Fines" color="var(--stamp)"/>
        </div>

        <h3 className="display" style={{ fontSize: 15, margin: '0 0 10px' }}>Currently borrowed</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {MY_BORROWS.map(br => {
            const b = BookOf(br.bookId);
            const due = dueLabel(br.dueDate);
            return (
              <div key={br.id} style={{
                background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10,
                padding: 10, display: 'flex', gap: 10, alignItems: 'center',
              }}>
                <Cover book={b} w={32} h={48}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
                  <div style={{ marginTop: 4 }}><Pill tone={due.tone}>{due.text}</Pill></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MobileLibrarian });
