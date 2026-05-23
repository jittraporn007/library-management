// Librarian Dashboard sections: Overview + Circulation desk

function OverviewSection() {
  return (
    <div style={{ padding: '28px 32px 60px' }}>
      {/* KPI strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <Kpi label="Borrowed today"   value="247" delta="+12%" tone="ok" spark={BORROW_TREND}/>
        <Kpi label="Returned today"   value="184" delta="+8%"  tone="ok" spark={RETURN_TREND}/>
        <Kpi label="Holds pending"    value="32"  delta="—"    tone="neutral" spark={[20,22,25,24,26,28,30,31,32,30,31,32]} sparkColor="var(--plum)"/>
        <Kpi label="Overdue items"    value="14"  delta="+3"   tone="warn" spark={[6,8,9,11,10,12,10,11,12,13,11,14]} sparkColor="var(--stamp)"/>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 28 }}>
        {/* Trend chart */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div className="eyebrow">Circulation · 12 weeks</div>
              <h2 className="display" style={{ margin: '4px 0 0', fontSize: 22 }}>Borrow & return trend</h2>
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
              <Legend color="var(--stamp)" label="Borrows"/>
              <Legend color="var(--forest)" label="Returns"/>
            </div>
          </div>
          <TwoLineChart borrow={BORROW_TREND} ret={RETURN_TREND}/>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ink-3)', fontFamily: 'var(--mono)', marginTop: 6 }}>
            <span>W09</span><span>W12</span><span>W15</span><span>W18</span><span>W21</span><span>W24</span>
          </div>
        </div>

        {/* Category mix */}
        <div style={cardStyle}>
          <div className="eyebrow">By category</div>
          <h2 className="display" style={{ margin: '4px 0 16px', fontSize: 22 }}>Collection mix</h2>
          <CategoryBars data={CATEGORY_MIX}/>
        </div>
      </div>

      {/* Activity + popular */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
        <div style={cardStyle}>
          <div className="eyebrow">Activity feed</div>
          <h2 className="display" style={{ margin: '4px 0 18px', fontSize: 22 }}>Live circulation</h2>
          <ActivityFeed/>
        </div>
        <div style={cardStyle}>
          <div className="eyebrow">Most borrowed · this week</div>
          <h2 className="display" style={{ margin: '4px 0 18px', fontSize: 22 }}>Popular titles</h2>
          <PopularList/>
        </div>
      </div>
    </div>
  );
}

const cardStyle = {
  background: 'var(--card)', border: '1px solid var(--line)',
  borderRadius: 12, padding: 22,
};

function Kpi({ label, value, delta, tone, spark, sparkColor = 'var(--stamp)' }) {
  const toneFg = tone === 'ok' ? 'var(--moss)' : tone === 'warn' ? 'var(--stamp)' : 'var(--ink-3)';
  return (
    <div style={cardStyle}>
      <div className="eyebrow">{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 6 }}>
        <div className="display num" style={{ fontSize: 44, lineHeight: 1, color: 'var(--ink)' }}>{value}</div>
        <div style={{ fontSize: 12, color: toneFg, fontWeight: 500 }}>{delta}</div>
      </div>
      <div style={{ marginTop: 12 }}>
        <Spark data={spark} w={260} h={28} color={sparkColor}/>
      </div>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ink-2)' }}>
      <span style={{ width: 10, height: 2, background: color, borderRadius: 2 }}/> {label}
    </span>
  );
}

function TwoLineChart({ borrow, ret, w = 620, h = 200 }) {
  const data = [...borrow, ...ret];
  const max = Math.max(...data); const min = Math.min(...data);
  const pad = 16;
  const dx = (w - pad*2) / (borrow.length - 1);
  const y = v => h - pad - ((v - min) / (max - min || 1)) * (h - pad*2);
  const lineFor = (arr) => arr.map((v,i) => `${i?'L':'M'}${(pad + i*dx).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const areaFor = (arr) => `${lineFor(arr)} L${pad + (arr.length-1)*dx} ${h-pad} L${pad} ${h-pad}Z`;
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', overflow: 'visible' }}>
      {/* grid lines */}
      {[0, 0.5, 1].map((t,i) => (
        <line key={i} x1={pad} x2={w-pad} y1={pad + t*(h-pad*2)} y2={pad + t*(h-pad*2)} stroke="var(--line)" strokeWidth="1" strokeDasharray={i===1?'2 4':''}/>
      ))}
      <path d={areaFor(borrow)} fill="var(--stamp)" opacity="0.08"/>
      <path d={lineFor(borrow)} fill="none" stroke="var(--stamp)" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/>
      <path d={lineFor(ret)} fill="none" stroke="var(--forest)" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="4 3"/>
      {/* end dots */}
      <circle cx={pad + (borrow.length-1)*dx} cy={y(borrow[borrow.length-1])} r="4" fill="var(--stamp)"/>
      <circle cx={pad + (ret.length-1)*dx} cy={y(ret[ret.length-1])} r="4" fill="var(--forest)"/>
    </svg>
  );
}

function CategoryBars({ data }) {
  const total = data.reduce((s,d)=>s+d.count,0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {data.map(d => {
        const pct = (d.count/total)*100;
        return (
          <div key={d.name}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
              <span style={{ color: 'var(--ink-2)' }}>{d.name}</span>
              <span className="mono" style={{ color: 'var(--ink-3)' }}>{d.count}</span>
            </div>
            <div style={{ height: 6, background: 'var(--inset)', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: pct + '%', height: '100%', background: d.color }}/>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ActivityFeed() {
  const events = [
    { t: '14:23', kind: 'borrow', text: '*Marcus Chen* checked out *Designing Data-Intensive Applications*', tone: 'amber' },
    { t: '14:19', kind: 'return', text: '*Saoirse Walsh* returned *Sapiens* · on time', tone: 'moss' },
    { t: '14:11', kind: 'hold', text: 'Hold ready: *Educated* for *Eleanor Vance*', tone: 'forest' },
    { t: '14:02', kind: 'overdue', text: '*Project Hail Mary* now 6 days overdue · *Marcus Chen*', tone: 'stamp' },
    { t: '13:54', kind: 'borrow', text: '*Diego Romero* checked out *Pachinko*', tone: 'amber' },
    { t: '13:41', kind: 'return', text: '*Priya Sharma* returned *Klara and the Sun*', tone: 'moss' },
    { t: '13:33', kind: 'fine', text: '*Diego Romero* paid $3.00 fine', tone: 'plum' },
  ];
  const colorMap = { amber: 'var(--amber)', moss: 'var(--moss)', forest: 'var(--forest)', stamp: 'var(--stamp)', plum: 'var(--plum)' };
  const renderText = (t) => t.split(/(\*[^*]+\*)/g).map((p,i) =>
    p.startsWith('*') ? <strong key={i} style={{ color: 'var(--ink)', fontWeight: 500 }}>{p.slice(1,-1)}</strong> : <span key={i}>{p}</span>
  );
  return (
    <div style={{ position: 'relative', paddingLeft: 18 }}>
      <div style={{ position: 'absolute', left: 5, top: 4, bottom: 4, width: 1, background: 'var(--line)' }}/>
      {events.map((e,i) => (
        <div key={i} style={{
          display: 'grid', gridTemplateColumns: '52px 1fr', gap: 10,
          padding: '8px 0',
          alignItems: 'baseline',
        }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>{e.t}</div>
          <div style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5, position: 'relative' }}>
            <span style={{
              position: 'absolute', left: -25, top: 7,
              width: 9, height: 9, borderRadius: '50%',
              background: colorMap[e.tone], boxShadow: '0 0 0 3px var(--card)',
            }}/>
            {renderText(e.text)}
          </div>
        </div>
      ))}
    </div>
  );
}

function PopularList() {
  const list = [
    { rank: 1, bookId: 'b07', count: 38 },
    { rank: 2, bookId: 'b10', count: 31 },
    { rank: 3, bookId: 'b06', count: 28 },
    { rank: 4, bookId: 'b02', count: 24 },
    { rank: 5, bookId: 'b08', count: 21 },
  ];
  const max = list[0].count;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {list.map(it => {
        const b = BookOf(it.bookId);
        return (
          <div key={it.bookId} style={{ display: 'grid', gridTemplateColumns: '20px 40px 1fr 60px', gap: 12, alignItems: 'center' }}>
            <div className="display num" style={{ fontSize: 22, color: 'var(--ink-3)' }}>{it.rank}</div>
            <Cover book={b} w={32} h={48}/>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
              <div style={{ height: 4, background: 'var(--inset)', borderRadius: 999, overflow: 'hidden', marginTop: 6 }}>
                <div style={{ width: (it.count/max*100)+'%', height: '100%', background: 'var(--ink)' }}/>
              </div>
            </div>
            <div className="mono num" style={{ textAlign: 'right', fontSize: 13, color: 'var(--ink-2)' }}>{it.count}</div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Circulation desk
// ─────────────────────────────────────────────────────────────
function CirculationSection() {
  const [mode, setMode] = React.useState('pickup'); // pickup | borrow | return
  const [memberId, setMemberId] = React.useState('m02');
  const [memberQuery, setMemberQuery] = React.useState('');
  const [memberConfirmed, setMemberConfirmed] = React.useState(true);
  const [scanned, setScanned] = React.useState([
    { bookId: 'b03', barcode: 'AB-29104', status: 'ok' },
    { bookId: 'b08', barcode: 'AB-19223', status: 'ok' },
  ]);
  const [returned, setReturned] = React.useState([
    { bookId: 'b05', barcode: 'AB-12042', dueDate: '2026-05-20', condition: 'good' },
    { bookId: 'b11', barcode: 'AB-44521', dueDate: '2026-05-01', condition: 'good', fine: 14 },
  ]);
  const [barcodeInput, setBarcodeInput] = React.useState('');
  const [scanError, setScanError] = React.useState('');
  const [toast, setToast] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [confirmation, setConfirmation] = React.useState(null);
  const scanInputRef = React.useRef(null);

  // Focus scan input on load and when mode changes
  React.useEffect(() => {
    const t = setTimeout(() => scanInputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [mode]);

  // F2 = focus scan input
  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F2') { e.preventDefault(); scanInputRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const member = MemberOf(memberId);
  const items = mode === 'borrow' ? scanned : returned;
  const totalFine = returned.reduce((s, r) => s + (r.fine || 0), 0);
  const dueDate = 'May 22, 2026';

  // Show a transient toast
  const flashToast = (text, tone = 'ok') => {
    setToast({ text, tone });
    setTimeout(() => setToast(null), 2200);
  };

  // Member lookup — search by card or name
  const searchMember = () => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) { setMemberConfirmed(true); flashToast('Member confirmed', 'ok'); return; }
    const m = MEMBERS.find(m =>
      m.card.toLowerCase() === q ||
      m.card.toLowerCase().includes(q) ||
      m.name.toLowerCase().includes(q)
    );
    if (m) {
      setMemberId(m.id);
      setMemberConfirmed(true);
      setMemberQuery('');
      flashToast(`Loaded ${m.name}`, 'ok');
    } else {
      flashToast('No member matched that ID', 'warn');
    }
  };

  // Handle scan submit — Enter in the barcode input
  const handleScan = (e) => {
    e.preventDefault();
    const code = barcodeInput.trim().toUpperCase();
    if (!code) return;

    // Already in list? duplicate
    const list = mode === 'borrow' ? scanned : returned;
    if (list.find(x => x.barcode === code)) {
      setScanError(`${code} is already in the list.`);
      flashToast('Already scanned', 'warn');
      setBarcodeInput('');
      return;
    }

    // Resolve barcode → book. Use a deterministic hash, or
    // accept AB-xxxxx codes that map to known mock books.
    const found = resolveBarcode(code);
    if (!found) {
      setScanError(`Unknown barcode ${code}. Use AB-##### or any title text.`);
      flashToast('Unknown barcode', 'warn');
      setBarcodeInput('');
      return;
    }

    setScanError('');
    setBarcodeInput('');

    if (mode === 'borrow') {
      setScanned(prev => [...prev, { bookId: found.id, barcode: code, status: 'ok' }]);
      flashToast(`Added ${found.title}`, 'ok');
    } else {
      // Mock a was-due-date: random
      const was = Math.random() > 0.5 ? '2026-05-01' : '2026-05-20';
      const days = Math.max(0, Math.floor((new Date(2026,4,15) - new Date(was)) / 86400000));
      setReturned(prev => [...prev, {
        bookId: found.id, barcode: code, dueDate: was,
        condition: 'good',
        ...(days > 0 ? { fine: days } : {}),
      }]);
      flashToast(`Returned ${found.title}`, 'ok');
    }
  };

  const removeItem = (i) => {
    if (mode === 'borrow') setScanned(arr => arr.filter((_, idx) => idx !== i));
    else setReturned(arr => arr.filter((_, idx) => idx !== i));
  };

  const reset = () => {
    setBarcodeInput('');
    setScanError('');
    if (mode === 'borrow') setScanned([]);
    else setReturned([]);
  };

  const confirm = () => {
    if (items.length === 0) {
      flashToast('Scan at least one book', 'warn');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setConfirmation({
        mode,
        member,
        items: [...items],
        dueDate: mode === 'borrow' ? dueDate : null,
        totalFine: mode === 'return' ? totalFine : 0,
        ref: 'ATH-' + String(Math.floor(Math.random()*9e6)+1e6),
      });
    }, 900);
  };

  const closeConfirmation = () => {
    setConfirmation(null);
    if (mode === 'borrow') setScanned([]);
    else setReturned([]);
    setTimeout(() => scanInputRef.current?.focus(), 50);
  };

  // Enter on global level when items > 0 confirms
  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && items.length > 0 && !submitting) {
        e.preventDefault();
        confirm();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line
  }, [items, submitting]);

  return (
    <div style={{
      padding: '28px 32px 60px',
      display: 'grid',
      gridTemplateColumns: mode === 'pickup' ? '1fr' : '1.4fr 1fr',
      gap: 24, position: 'relative',
    }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'absolute', top: 16, right: 32, zIndex: 50,
          padding: '10px 16px', borderRadius: 999,
          background: toast.tone === 'warn' ? 'var(--stamp)' : 'var(--ink)',
          color: '#FFF', fontSize: 13, fontWeight: 500,
          boxShadow: '0 8px 24px -8px rgba(0,0,0,.25)',
          animation: 'pillIn 220ms var(--ease-out) both',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#FFF' }}/>
          {toast.text}
        </div>
      )}

      {/* Workflow column */}
      <div>
        {/* Mode tabs */}
        <div style={{
          display: 'inline-flex', padding: 4, background: 'var(--card)',
          borderRadius: 10, border: '1px solid var(--line)', marginBottom: 20,
        }}>
          {[
            { id: 'pickup', label: 'Approve pickup', badge: PENDING_BORROWS.length },
            { id: 'borrow', label: 'Walk-in checkout' },
            { id: 'return', label: 'Return' },
          ].map(m => (
            <button key={m.id} onClick={() => setMode(m.id)} style={{
              padding: '8px 18px', borderRadius: 7, border: 0,
              background: mode === m.id ? 'var(--ink)' : 'transparent',
              color: mode === m.id ? 'var(--paper)' : 'var(--ink-2)',
              fontSize: 13, fontWeight: 500, cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              {m.label}
              {m.badge !== undefined && (
                <span className="mono" style={{
                  padding: '1px 6px', borderRadius: 999,
                  background: mode === m.id ? 'rgba(255,255,255,.18)' : 'var(--amber-tint)',
                  color: mode === m.id ? 'var(--paper)' : 'var(--amber)',
                  fontSize: 10, fontWeight: 600,
                }}>{m.badge}</span>
              )}
            </button>
          ))}
        </div>

        {/* Step 1: member */}
        {mode !== 'pickup' && (<>
        <Step n={1} title="Identify member" complete={memberConfirmed}>
          <form onSubmit={e => { e.preventDefault(); searchMember(); }} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
                <Ico.scan/>
              </div>
              <input
                value={memberQuery || member.card}
                onFocus={e => { if (memberQuery === '') setMemberQuery(''); }}
                onChange={e => { setMemberQuery(e.target.value); setMemberConfirmed(false); }}
                placeholder="Scan or type member card (AC-#####)"
                style={{
                  width: '100%', height: 44, paddingLeft: 44, paddingRight: 14,
                  fontFamily: 'var(--mono)', fontSize: 14,
                  background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 8,
                  color: 'var(--ink)', outline: 'none',
                }}/>
            </div>
            <button type="submit" style={{
              padding: '10px 16px', borderRadius: 8, border: '1px solid var(--line)',
              background: 'var(--card)', color: 'var(--ink-2)', fontSize: 13, cursor: 'pointer',
            }}>Search</button>
          </form>

          {/* Member card */}
          <div style={{
            marginTop: 14, padding: 16, borderRadius: 10,
            background: 'var(--feature-bg)', color: 'var(--feature-fg)',
            display: 'flex', alignItems: 'center', gap: 14,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', right: 18, top: 14,
              opacity: 0.6, transform: 'rotate(-6deg)',
            }}>
              <Stamp color="#E2B158" size={10}>verified</Stamp>
            </div>
            <Avatar member={member} size={56}/>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 18, fontWeight: 500 }}>{member.name}</div>
              <div className="mono" style={{ fontSize: 12, color: 'var(--feature-sub)' }}>
                {member.card} · joined {member.joined}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24, paddingRight: 20 }}>
              <MiniStat label="Borrowed" value="3 / 5"/>
              <MiniStat label="Holds" value="1"/>
              <MiniStat label="Fines" value={<span style={{ color: 'var(--stamp)' }}>$6</span>}/>
            </div>
          </div>
        </Step>

        {/* Step 2: scan books */}
        <Step n={2} title={mode === 'borrow' ? 'Scan books to check out' : 'Scan books being returned'} complete={items.length > 0}>
          <form onSubmit={handleScan} style={{
            border: '1.5px dashed ' + (scanError ? 'var(--stamp)' : 'var(--line-strong)'),
            borderRadius: 10,
            padding: 14, background: 'var(--inset)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: 8, background: 'var(--card)',
              border: '1px solid var(--line)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: 'var(--ink-2)', flexShrink: 0,
            }}>
              <Ico.scan/>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <input
                ref={scanInputRef}
                value={barcodeInput}
                onChange={e => { setBarcodeInput(e.target.value); setScanError(''); }}
                placeholder="Type or scan barcode (e.g. AB-29104) and press Enter"
                style={{
                  width: '100%', height: 28, padding: 0, border: 0, background: 'transparent',
                  color: 'var(--ink)', fontSize: 15, fontFamily: 'var(--mono)', outline: 'none',
                  letterSpacing: '0.02em',
                }}
              />
              <div style={{ fontSize: 11.5, color: scanError ? 'var(--stamp)' : 'var(--ink-3)', marginTop: 2 }}>
                {scanError || 'Scanner connected · CRX-204 · F2 to focus · Enter to add'}
              </div>
            </div>
            <button type="submit" disabled={!barcodeInput.trim()} style={{
              height: 40, padding: '0 16px', borderRadius: 8, border: 0,
              background: barcodeInput.trim() ? 'var(--ink)' : 'var(--line-strong)',
              color: barcodeInput.trim() ? 'var(--paper)' : 'var(--ink-3)',
              fontSize: 13, fontWeight: 500,
              cursor: barcodeInput.trim() ? 'pointer' : 'not-allowed',
              display: 'inline-flex', alignItems: 'center', gap: 6,
              flexShrink: 0,
            }}>
              <Ico.plus/> Add
            </button>
          </form>

          {/* List of items */}
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.length === 0 ? (
              <div style={{
                padding: '24px 18px', textAlign: 'center', borderRadius: 10,
                color: 'var(--ink-3)', background: 'var(--surface)', border: '1px dashed var(--line)',
                fontSize: 13,
              }}>
                {mode === 'borrow' ? 'No books scanned yet.' : 'No returns yet.'}
              </div>
            ) : items.map((s, i) => {
              const b = BookOf(s.bookId);
              const overdue = s.fine;
              return (
                <div key={`${s.barcode}-${i}`} style={{
                  display: 'grid', gridTemplateColumns: '36px 1fr 120px 100px 32px',
                  gap: 14, alignItems: 'center',
                  padding: 12, background: 'var(--card)',
                  border: '1px solid var(--line)', borderRadius: 8,
                  animation: 'fadeUp 200ms var(--ease-out) both',
                }}>
                  <Cover book={b} w={28} h={42}/>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>{b.title}</div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{s.barcode}</div>
                  </div>
                  <div>
                    {mode === 'borrow' ? (
                      <div>
                        <div className="eyebrow" style={{ marginBottom: 2 }}>Due</div>
                        <div className="mono" style={{ fontSize: 12 }}>{dueDate}</div>
                      </div>
                    ) : (
                      <div>
                        <div className="eyebrow" style={{ marginBottom: 2 }}>Was due</div>
                        <div className="mono" style={{ fontSize: 12 }}>{s.dueDate}</div>
                      </div>
                    )}
                  </div>
                  <div>
                    {overdue ? (
                      <Pill tone="overdue">+ ${overdue} fine</Pill>
                    ) : (
                      <Pill tone="ok">{mode === 'borrow' ? 'OK' : 'On time'}</Pill>
                    )}
                  </div>
                  <button onClick={() => removeItem(i)} title="Remove" style={{
                    width: 28, height: 28, borderRadius: 6, border: 0, background: 'transparent',
                    color: 'var(--ink-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Ico.close/></button>
                </div>
              );
            })}
          </div>
        </Step>

        {/* Step 3: confirm */}
        <Step n={3} title={mode === 'borrow' ? 'Confirm checkout' : 'Confirm return'} complete={false} last>
          <div style={{
            background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10,
            padding: 18,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ color: 'var(--ink-3)', fontSize: 13 }}>Items</span>
              <span className="mono">{items.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ color: 'var(--ink-3)', fontSize: 13 }}>{mode === 'borrow' ? 'Due date' : 'Late fees'}</span>
              <span className="mono">{mode === 'borrow' ? dueDate : `$${totalFine.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
              <span style={{ color: 'var(--ink-3)', fontSize: 13 }}>{mode === 'borrow' ? 'Holds satisfied' : 'Queue next'}</span>
              <span className="mono">{mode === 'borrow' ? '0' : items.length > 0 ? '1 · notify Marcus C.' : '—'}</span>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={reset} style={{
                flex: 1, padding: '12px 16px', borderRadius: 8, border: '1px solid var(--line)',
                background: 'transparent', color: 'var(--ink-2)', fontSize: 14, cursor: 'pointer',
              }}>Cancel</button>
              <button
                onClick={confirm}
                disabled={items.length === 0 || submitting}
                style={{
                  flex: 2, padding: '12px 16px', borderRadius: 8, border: 0,
                  background: items.length > 0 ? 'var(--ink)' : 'var(--line-strong)',
                  color: items.length > 0 ? 'var(--paper)' : 'var(--ink-3)',
                  fontSize: 14, fontWeight: 500,
                  cursor: items.length > 0 && !submitting ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                {submitting
                  ? (<><svg width="14" height="14" viewBox="0 0 16 16" style={{ animation:'spin 700ms linear infinite' }}><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity=".25"/><path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round"/></svg> Processing…</>)
                  : (<><Ico.check/> {mode === 'borrow' ? 'Confirm checkout (⌘↵)' : 'Confirm return (⌘↵)'}</>)
                }
              </button>
            </div>
          </div>
        </Step>
        </>)}

        {mode === 'pickup' && <PickupQueueView/>}
      </div>

      {/* Right column — member context (hidden in pickup-approval mode where context is per-row) */}
      {mode !== 'pickup' && (
      <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={cardStyle}>
          <div className="eyebrow">Member context</div>
          <h3 className="display" style={{ fontSize: 20, margin: '4px 0 14px' }}>{member.name}'s shelf</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {MY_BORROWS.map(br => {
              const b = BookOf(br.bookId);
              const due = dueLabel(br.dueDate);
              return (
                <div key={br.id} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Cover book={b} w={36} h={54}/>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</div>
                    <div style={{ marginTop: 4 }}><Pill tone={due.tone}>{due.text}</Pill></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={cardStyle}>
          <div className="eyebrow">Validation</div>
          <h3 className="display" style={{ fontSize: 20, margin: '4px 0 14px' }}>Borrow eligibility</h3>
          <Check ok label="Within 5-book borrow limit" sub="3 of 5 used"/>
          <Check warn label="Outstanding fine" sub="$6.00 unpaid — manual override available"/>
          <Check ok label="Card not expired" sub="Valid through 2027-08"/>
          <Check ok label="No flags on account"/>
        </div>

        {/* Quick-scan hint card */}
        <div style={{
          ...cardStyle, padding: 14,
          background: 'var(--inset)', border: '1px dashed var(--line-strong)',
        }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Try a barcode</div>
          <div style={{ fontSize: 12, color: 'var(--ink-2)', lineHeight: 1.5 }}>
            Type any of the demo codes below and press Enter — or just type a book title.
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {['AB-44521','AB-12042','AB-83012','clean code','sapiens'].map(c => (
              <button key={c} onClick={() => { setBarcodeInput(c); scanInputRef.current?.focus(); }}
                className="mono" style={{
                  padding: '4px 9px', borderRadius: 999, fontSize: 11,
                  border: '1px solid var(--line-strong)', background: 'var(--surface)',
                  color: 'var(--ink-2)', cursor: 'pointer', fontFamily: 'var(--mono)',
                }}>{c}</button>
            ))}
          </div>
        </div>
      </aside>
      )}

      {/* Confirmation modal */}
      {confirmation && (
        <ConfirmationModal data={confirmation} onClose={closeConfirmation}/>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Pickup approval queue — "Borrow Now" lifecycle
// PendingBorrow → Borrowed when librarian approves at the desk.
// PendingBorrow → Expired → Available if the pickup window lapses.
// ─────────────────────────────────────────────────────────────
// Shared header cell style for the pickup queue table
const hdr = { fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em', fontWeight: 500 };

// Per-member validation snapshot — mocks what the live system would derive
// from borrow records, fines, and reservation tables. Used to render the
// pre-approval validation checklist.
const MEMBER_VALIDATION = {
  m01: { status: 'Active',    activeBorrows: 2, maxBorrows: 5, unpaidFine: 4.00,  pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0182', cardExpires: '2027-08-31', joined: '2021-03-14' },
  m02: { status: 'Active',    activeBorrows: 3, maxBorrows: 5, unpaidFine: 6.00,  pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0207', cardExpires: '2026-12-31', joined: '2019-08-02' },
  m03: { status: 'Active',    activeBorrows: 1, maxBorrows: 5, unpaidFine: 0,     pendingRequests: 2, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0312', cardExpires: '2028-01-31', joined: '2023-01-20' },
  m04: { status: 'Inactive',  activeBorrows: 5, maxBorrows: 5, unpaidFine: 0,     pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0408', cardExpires: '2026-09-30', joined: '2020-11-09' },
  m05: { status: 'Suspended', activeBorrows: 0, maxBorrows: 5, unpaidFine: 28.50, pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0511', cardExpires: '2027-06-30', joined: '2024-06-30' },
  m06: { status: 'Active',    activeBorrows: 4, maxBorrows: 5, unpaidFine: 0,     pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0644', cardExpires: '2027-04-30', joined: '2023-04-04' },
  m07: { status: 'Active',    activeBorrows: 0, maxBorrows: 5, unpaidFine: 0,     pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0719', cardExpires: '2026-07-31', joined: '2018-07-19' },
  m08: { status: 'Active',    activeBorrows: 2, maxBorrows: 5, unpaidFine: 1.50,  pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0811', cardExpires: '2028-01-31', joined: '2024-01-11' },
  m09: { status: 'Active',    activeBorrows: 1, maxBorrows: 5, unpaidFine: 0,     pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-0912', cardExpires: '2027-09-30', joined: '2022-09-12' },
  m10: { status: 'Active',    activeBorrows: 0, maxBorrows: 5, unpaidFine: 0,     pendingRequests: 1, maxPending: 2, photoUrl: null, phone: '+1 (415) 555-1002', cardExpires: '2028-11-30', joined: '2024-11-02' },
};
const validationFor = (id) => MEMBER_VALIDATION[id] || { status: 'Active', activeBorrows: 0, maxBorrows: 5, unpaidFine: 0, pendingRequests: 1, maxPending: 2, phone: '—', cardExpires: '—', joined: '—' };

function PickupQueueView() {
  const [items, setItems] = React.useState(PENDING_BORROWS);
  const [rejectingId, setRejectingId] = React.useState(null);
  const [inspectingId, setInspectingId] = React.useState(PENDING_BORROWS[2]?.id || null); // open one by default to demo
  const [search, setSearch] = React.useState('');
  const [urgencyFilter, setUrgencyFilter] = React.useState('all'); // all | urgent | today | tomorrow
  const [density, setDensity] = React.useState('comfy'); // comfy | compact
  const [toast, setToast] = React.useState(null);
  const flash = (text, tone = 'ok') => {
    setToast({ text, tone });
    setTimeout(() => setToast(null), 2400);
  };

  // ── filter + sort
  const filtered = items
    .filter(pb => {
      if (urgencyFilter === 'urgent'   && pb.hoursLeft > 6)  return false;
      if (urgencyFilter === 'today'    && (pb.hoursLeft <= 6 || pb.hoursLeft > 24)) return false;
      if (urgencyFilter === 'tomorrow' && pb.hoursLeft <= 24) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      const m = MemberOf(pb.memberId);
      const b = BookOf(pb.bookId);
      return (b?.title || '').toLowerCase().includes(q)
          || (m?.name  || '').toLowerCase().includes(q)
          || (m?.card  || '').toLowerCase().includes(q)
          || (pb.barcode || '').toLowerCase().includes(q)
          || (pb.shelf   || '').toLowerCase().includes(q);
    })
    .sort((a, b) => a.hoursLeft - b.hoursLeft);

  // ── group by time bucket
  const groups = [
    { id: 'urgent',   label: 'Urgent',   sub: 'Less than 6 hours left',  match: pb => pb.hoursLeft <= 6,                        tone: 'stamp' },
    { id: 'today',    label: 'Today',    sub: '6 – 24 hours',           match: pb => pb.hoursLeft > 6  && pb.hoursLeft <= 24, tone: 'amber' },
    { id: 'tomorrow', label: 'Tomorrow', sub: '24 – 48 hours',         match: pb => pb.hoursLeft > 24,                       tone: 'ink' },
  ].map(g => ({ ...g, items: filtered.filter(g.match) })).filter(g => g.items.length > 0);

  const urgentCount   = items.filter(pb => pb.hoursLeft <= 6).length;
  const todayCount    = items.filter(pb => pb.hoursLeft > 6 && pb.hoursLeft <= 24).length;
  const tomorrowCount = items.filter(pb => pb.hoursLeft > 24).length;


  // ── actions
  const approve = (id) => {
    const it = items.find(x => x.id === id);
    setItems(arr => arr.filter(x => x.id !== id));
    if (it) {
      const m = MemberOf(it.memberId);
      flash(`Approved · ${m?.name || 'member'} · 14-day loan started`, 'ok');
    }
  };
  const reject = (id, reasonId) => {
    const it = items.find(x => x.id === id);
    const reason = REJECT_REASONS.find(r => r.id === reasonId);
    setItems(arr => arr.filter(x => x.id !== id));
    setRejectingId(null);
    if (it && reason) {
      const m = MemberOf(it.memberId);
      flash(`Rejected · ${m?.name || 'member'} notified · ${reason.label}`, 'warn');
    }
  };

  const cw = density === 'compact'
    ? { row: '8px 18px',  cover: { w: 32, h: 48 } }
    : { row: '14px 18px', cover: { w: 42, h: 62 } };

  return (
    <div style={{ position: 'relative' }}>
      {toast && (
        <div style={{
          position: 'absolute', top: -8, right: 0, zIndex: 20,
          padding: '8px 14px', borderRadius: 999,
          background: toast.tone === 'warn' ? 'var(--stamp)' : 'var(--ink)',
          color: '#FFF', fontSize: 12.5, fontWeight: 500,
          boxShadow: '0 8px 24px -8px rgba(0,0,0,.25)',
          animation: 'pillIn 220ms var(--ease-out) both',
        }}>{toast.text}</div>
      )}

      {/* Headline summary strip */}
      <div style={{
        padding: '16px 18px', borderRadius: 12,
        background: 'var(--inset)',
        display: 'flex', gap: 14, alignItems: 'center',
        marginBottom: 14,
      }}>
        <span style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'var(--amber-tint)', color: 'var(--amber)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}><Ico.clock/></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>
            {items.length} member{items.length === 1 ? '' : 's'} waiting for pickup approval
          </div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 3 }}>
            Tap a row to open the verification panel · validate the member (active, within limits, correct person) and book (found, condition, barcode), then approve or reject.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 22, paddingRight: 6 }}>
          <SummaryNum label="Urgent"    value={urgentCount}   tone="stamp"/>
          <SummaryNum label="Today"     value={todayCount}    tone="amber"/>
          <SummaryNum label="Tomorrow"  value={tomorrowCount} tone="ink"/>
        </div>
      </div>

      {/* Toolbar — search + urgency filter + density */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap',
      }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
            <Ico.search/>
          </span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search member, card, book, barcode…"
            style={{
              width: '100%', height: 34, padding: '0 12px 0 38px', borderRadius: 8,
              border: '1px solid var(--line)', background: 'var(--card)',
              color: 'var(--ink)', fontSize: 13, outline: 'none',
              boxSizing: 'border-box', fontFamily: 'inherit',
            }}
          />
        </div>

        {[
          { id: 'all',      label: 'All',      count: items.length },
          { id: 'urgent',   label: 'Urgent',   count: urgentCount,   tone: 'stamp' },
          { id: 'today',    label: 'Today',    count: todayCount,    tone: 'amber' },
          { id: 'tomorrow', label: 'Tomorrow', count: tomorrowCount, tone: 'ink' },
        ].map(f => {
          const active = urgencyFilter === f.id;
          return (
            <button key={f.id} onClick={() => setUrgencyFilter(f.id)} style={{
              padding: '6px 12px', borderRadius: 999,
              border: '1px solid ' + (active ? 'var(--ink)' : 'var(--line)'),
              background: active ? 'var(--ink)' : 'transparent',
              color: active ? 'var(--paper)' : 'var(--ink-2)',
              fontSize: 12, fontWeight: 500, cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              {f.label}
              <span className="mono" style={{
                padding: '0 5px', borderRadius: 999,
                background: active ? 'rgba(255,255,255,.18)' : 'var(--inset)',
                color: active ? 'var(--paper)' : 'var(--ink-3)',
                fontSize: 10, fontWeight: 600,
              }}>{f.count}</span>
            </button>
          );
        })}

        <div style={{ flex: 1 }}/>

        <div style={{
          display: 'inline-flex', padding: 2, borderRadius: 7,
          border: '1px solid var(--line)', background: 'var(--card)',
        }}>
          {[
            { id: 'comfy',   label: 'Comfy'   },
            { id: 'compact', label: 'Compact' },
          ].map(d => (
            <button key={d.id} onClick={() => setDensity(d.id)} style={{
              padding: '4px 10px', borderRadius: 5, border: 0,
              background: density === d.id ? 'var(--ink)' : 'transparent',
              color: density === d.id ? 'var(--paper)' : 'var(--ink-2)',
              fontSize: 11.5, fontWeight: 500, cursor: 'pointer',
            }}>{d.label}</button>
          ))}
        </div>
      </div>

      {/* Queue table */}
      <div style={{
        background: 'var(--card)', border: '1px solid var(--line)',
        borderRadius: 12, overflow: 'hidden',
      }}>
        <div style={{
          display: 'grid', gridTemplateColumns: '60px 1fr 200px 130px 120px',
          gap: 14, padding: '10px 18px',
          background: 'var(--inset)', borderBottom: '1px solid var(--line)',
          position: 'sticky', top: 0, zIndex: 3,
        }}>
          <span/>
          <span className="mono" style={hdr}>BOOK · MEMBER</span>
          <span className="mono" style={hdr}>SHELF · BARCODE</span>
          <span className="mono" style={hdr}>EXPIRES</span>
          <span className="mono" style={hdr}/>
        </div>

        {groups.map(g => (
          <React.Fragment key={g.id}>
            {/* Bucket header */}
            <div style={{
              padding: '8px 18px',
              background: 'var(--paper)',
              borderTop: '1px solid var(--line)',
              borderBottom: '1px solid var(--line)',
              display: 'flex', alignItems: 'center', gap: 10,
              position: 'sticky', top: 41, zIndex: 2,
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: g.tone === 'stamp' ? 'var(--stamp)' : g.tone === 'amber' ? 'var(--amber)' : 'var(--ink-3)',
              }}/>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)' }}>{g.label}</span>
              <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.04em' }}>
                · {g.sub}
              </span>
              <div style={{ flex: 1 }}/>
              <span className="mono" style={{
                padding: '1px 7px', borderRadius: 999,
                background: g.tone === 'stamp' ? 'var(--stamp-tint)' : g.tone === 'amber' ? 'var(--amber-tint)' : 'var(--inset)',
                color: g.tone === 'stamp' ? 'var(--stamp)' : g.tone === 'amber' ? 'var(--amber)' : 'var(--ink-2)',
                fontSize: 10.5, fontWeight: 600,
              }}>{g.items.length}</span>
            </div>

            {g.items.map((pb) => {
              const book = BookOf(pb.bookId);
              const member = MemberOf(pb.memberId);
              if (!book || !member) return null;
              const urgent = pb.hoursLeft <= 6;
              const rejecting = rejectingId === pb.id;
              return (
                <React.Fragment key={pb.id}>
                  <div style={{
                    display: 'grid', gridTemplateColumns: '60px 1fr 200px 130px 120px',
                    gap: 14, alignItems: 'center',
                    padding: cw.row,
                    borderTop: '1px solid var(--line)',
                    background: rejecting     ? 'var(--stamp-tint)'
                              : inspectingId === pb.id ? 'var(--inset)'
                              : urgent        ? 'rgba(180, 83, 9, 0.04)'
                              : 'transparent',
                    transition: 'background-color 200ms var(--ease-out)',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    if (rejecting) return;
                    setInspectingId(inspectingId === pb.id ? null : pb.id);
                  }}>
                    <Cover book={book} w={cw.cover.w} h={cw.cover.h}/>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>{book.title}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                        <span style={{
                          width: 18, height: 18, borderRadius: '50%',
                          background: member.avatar, color: '#FFF',
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 9, fontWeight: 500,
                        }}>{member.initials}</span>
                        <span style={{ fontSize: 12, color: 'var(--ink-2)' }}>{member.name}</span>
                        <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)' }}>· {member.card}</span>
                      </div>
                    </div>
                    <div>
                      <div className="mono" style={{ fontSize: 12, color: 'var(--ink)' }}>{pb.barcode}</div>
                      <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>Shelf {pb.shelf}</div>
                    </div>
                    <div>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '3px 8px', borderRadius: 999,
                        background: urgent ? 'var(--stamp-tint)' : 'var(--amber-tint)',
                        color: urgent ? 'var(--stamp)' : 'var(--amber)',
                        fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600,
                      }}>
                        <span style={{ width: 5, height: 5, borderRadius: '50%', background: urgent ? 'var(--stamp)' : 'var(--amber)' }}/>
                        {pb.hoursLeft}h LEFT
                      </span>
                      <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', marginTop: 4 }}>
                        {pb.expiresAt.slice(5)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button onClick={(e) => {
                        e.stopPropagation();
                        setInspectingId(inspectingId === pb.id ? null : pb.id);
                        setRejectingId(null);
                      }} style={{
                        padding: '7px 14px', borderRadius: 8,
                        border: '1px solid ' + (inspectingId === pb.id ? 'var(--ink)' : 'var(--line-strong)'),
                        background: inspectingId === pb.id ? 'var(--ink)' : 'var(--card)',
                        color: inspectingId === pb.id ? 'var(--paper)' : 'var(--ink)',
                        fontSize: 12, fontWeight: 500, cursor: 'pointer',
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        transition: 'background-color 160ms var(--ease-out), border-color 160ms var(--ease-out)',
                      }} title="Verify member & validate request">
                        <Ico.search/> {inspectingId === pb.id ? 'Verifying…' : 'Verify'}
                        <span style={{ fontSize: 9, opacity: 0.7 }}>{inspectingId === pb.id ? '▴' : '▾'}</span>
                      </button>
                    </div>
                  </div>

                  {inspectingId === pb.id && !rejecting && (
                    <InspectionPanel
                      pb={pb} book={book} member={member}
                      onClose={() => setInspectingId(null)}
                      onApprove={() => approve(pb.id)}
                      onReject={() => { setInspectingId(null); setRejectingId(pb.id); }}
                    />
                  )}

                  {rejecting && (
                    <div style={{
                      padding: '14px 18px 18px',
                      background: 'var(--stamp-tint)',
                      borderBottom: '1px solid var(--line)',
                      animation: 'pillIn 220ms var(--ease-out) both',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <span style={{ color: 'var(--stamp)' }}><Ico.warn/></span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                            Why are you rejecting this pickup?
                          </div>
                          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-2)', marginTop: 2 }}>
                            {member.name} will be notified with the reason. The copy returns to the catalog (status → Available).
                          </div>
                        </div>
                      </div>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                        gap: 6,
                      }}>
                        {REJECT_REASONS.map(r => {
                          const Icon = Ico[r.icon] || Ico.warn;
                          return (
                            <button key={r.id} onClick={() => reject(pb.id, r.id)} style={{
                              display: 'flex', alignItems: 'center', gap: 10,
                              padding: '10px 12px', borderRadius: 8,
                              border: '1px solid var(--line)',
                              background: 'var(--card)',
                              color: 'var(--ink)', cursor: 'pointer',
                              textAlign: 'left', fontSize: 12.5, fontWeight: 500,
                              transition: 'background-color 160ms var(--ease-out), border-color 160ms var(--ease-out)',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--inset)'; e.currentTarget.style.borderColor = 'var(--stamp)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'var(--card)'; e.currentTarget.style.borderColor = 'var(--line)'; }}>
                              <span style={{
                                width: 22, height: 22, borderRadius: 6,
                                background: 'var(--stamp-tint)', color: 'var(--stamp)',
                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                              }}><Icon/></span>
                              <span style={{ flex: 1, minWidth: 0 }}>{r.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        ))}

        {filtered.length === 0 && (
          <div style={{
            padding: '50px 20px', textAlign: 'center',
            color: 'var(--ink-3)', fontSize: 13,
            background: 'var(--card)',
          }}>
            {items.length === 0
              ? <>No pending pickups. <span style={{ color: 'var(--moss)' }}>✓</span> All requests have been processed.</>
              : 'No pickups match the current filters.'}
          </div>
        )}
      </div>
    </div>
  );
}

// Compact summary number (used in the headline strip)
function SummaryNum({ label, value, tone }) {
  const fg = tone === 'stamp' ? 'var(--stamp)' : tone === 'amber' ? 'var(--amber)' : 'var(--ink)';
  return (
    <div style={{ textAlign: 'right' }}>
      <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </div>
      <div className="display" style={{ fontSize: 22, color: fg, lineHeight: 1, marginTop: 3 }}>{value}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Pickup verification panel — full member identity + validation
// checklist. Surfaces every "is this pickup eligible?" signal so
// the librarian can decide with confidence before tapping Approve.
// ─────────────────────────────────────────────────────────────
function InspectionPanel({ pb, book, member, onClose, onApprove, onReject }) {
  const v = validationFor(member.id);

  const memberChecks = [
    v.status === 'Active'
      ? { tone: 'ok',   label: 'Account active',     sub: `Joined ${v.joined} · card valid through ${v.cardExpires}` }
      : { tone: 'fail', label: `Account ${v.status.toLowerCase()}`,   sub: v.status === 'Suspended' ? 'Suspended for max-fine breach' : 'Pickup must be blocked or member reactivated' },
    v.unpaidFine === 0
      ? { tone: 'ok',   label: 'No unpaid fines',    sub: 'All charges settled' }
      : v.unpaidFine < 10
        ? { tone: 'warn', label: `Unpaid fine $${v.unpaidFine.toFixed(2)}`, sub: 'Within tolerance · manual override available' }
        : { tone: 'fail', label: `Unpaid fine $${v.unpaidFine.toFixed(2)}`, sub: 'Exceeds threshold · settle before borrowing' },
    v.activeBorrows < v.maxBorrows
      ? { tone: 'ok',   label: `Within borrow limit (${v.activeBorrows} / ${v.maxBorrows})`, sub: `${v.maxBorrows - v.activeBorrows} more slot${v.maxBorrows - v.activeBorrows === 1 ? '' : 's'} available` }
      : { tone: 'fail', label: `Borrow limit reached (${v.activeBorrows} / ${v.maxBorrows})`,   sub: 'Return a book to free up a slot' },
    v.pendingRequests <= v.maxPending
      ? { tone: 'ok',   label: `Within pending limit (${v.pendingRequests} / ${v.maxPending})`, sub: 'Including this request' }
      : { tone: 'fail', label: `Too many pending requests (${v.pendingRequests} / ${v.maxPending})`, sub: 'Cancel another pickup first' },
  ];

  const bookChecks = [
    { tone: 'ok', label: 'Book found on shelf', sub: `Hold shelf ${pb.shelf} · barcode ${pb.barcode}`, mono: true },
    { tone: 'ok', label: 'Condition good',      sub: 'Visual check · spine + pages intact' },
    { tone: 'ok', label: 'Barcode matches',     sub: 'Scanned code matches the reserved copy' },
  ];

  const hasFail = [...memberChecks, ...bookChecks].some(c => c.tone === 'fail');
  const hasWarn = !hasFail && [...memberChecks, ...bookChecks].some(c => c.tone === 'warn');

  const statusTone = v.status === 'Active' ? { bg: 'var(--moss-tint)', fg: 'var(--moss)' }
                   : v.status === 'Suspended' ? { bg: 'var(--stamp-tint)', fg: 'var(--stamp)' }
                   : { bg: 'var(--inset)', fg: 'var(--ink-3)' };

  return (
    <div style={{
      background: 'var(--inset)',
      borderTop: '1px solid var(--line)',
      borderBottom: '1px solid var(--line)',
      animation: 'pillIn 240ms var(--ease-out) both',
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 0 }}>
        <div style={{
          padding: '18px 20px',
          borderRight: '1px solid var(--line)',
          background: 'var(--card)',
        }}>
          <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.08em', marginBottom: 12 }}>
            MEMBER IDENTITY
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 64, height: 64, borderRadius: 10, flexShrink: 0,
              background: `repeating-linear-gradient(135deg, ${member.avatar} 0 8px, rgba(255,255,255,0.18) 8px 16px), ${member.avatar}`,
              color: '#FFF',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, fontWeight: 500,
              boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.2)',
              fontFamily: 'var(--display)',
            }}>{member.initials}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--ink)' }}>{member.name}</div>
              <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>
                {member.card}
              </div>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                marginTop: 6, padding: '2px 8px', borderRadius: 999,
                background: statusTone.bg, color: statusTone.fg,
                fontSize: 11, fontWeight: 600,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: statusTone.fg }}/>
                {v.status}
              </span>
            </div>
          </div>

          <div style={{
            marginTop: 14, paddingTop: 12,
            borderTop: '1px solid var(--line)',
            display: 'flex', flexDirection: 'column', gap: 6,
            fontSize: 12, color: 'var(--ink-2)',
          }}>
            <FactRow label="Email"    value={member.email}/>
            <FactRow label="Phone"    value={v.phone} mono/>
            <FactRow label="Member since" value={v.joined} mono/>
            <FactRow label="Card expires" value={v.cardExpires} mono/>
          </div>

          <div style={{
            marginTop: 14, padding: '10px 12px', borderRadius: 8,
            background: 'var(--amber-tint)',
            display: 'flex', gap: 8, alignItems: 'flex-start',
          }}>
            <span style={{ color: 'var(--amber)', flexShrink: 0, marginTop: 1 }}><Ico.warn/></span>
            <div style={{ fontSize: 11.5, color: 'var(--ink-2)', lineHeight: 1.4 }}>
              <strong style={{ color: 'var(--ink)' }}>Compare photo</strong> on the physical card with the member at the desk. Reject as <em style={{ fontStyle: 'normal', color: 'var(--stamp)' }}>Wrong member arrived</em> if they don't match.
            </div>
          </div>
        </div>

        <div style={{
          padding: '18px 20px',
          display: 'flex', flexDirection: 'column', gap: 14,
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.08em' }}>
              VALIDATION CHECKLIST
            </div>
            <span className="mono" style={{
              padding: '3px 8px', borderRadius: 999,
              background: hasFail ? 'var(--stamp-tint)' : hasWarn ? 'var(--amber-tint)' : 'var(--moss-tint)',
              color:      hasFail ? 'var(--stamp)'     : hasWarn ? 'var(--amber)'     : 'var(--moss)',
              fontSize: 10.5, fontWeight: 600,
            }}>
              {hasFail ? 'BLOCKED · resolve before approving' : hasWarn ? 'OK · with caveats' : 'READY FOR PICKUP'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <ChecklistBlock title="Member" rows={memberChecks}/>
            <ChecklistBlock title="Book copy" rows={bookChecks}/>
          </div>

          <div style={{
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid var(--line)',
            display: 'flex', gap: 8, alignItems: 'center',
          }}>
            <button onClick={onClose} style={{
              padding: '8px 14px', borderRadius: 8,
              border: '1px solid var(--line)', background: 'transparent',
              color: 'var(--ink-2)', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
            }}>Close</button>
            <div style={{ flex: 1 }}/>
            <button onClick={onReject} style={{
              padding: '9px 16px', borderRadius: 8,
              border: '1px solid var(--stamp)', background: 'transparent',
              color: 'var(--stamp)', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>Reject pickup ▾</button>
            <button
              onClick={onApprove}
              disabled={hasFail}
              style={{
                padding: '9px 20px', borderRadius: 8, border: 0,
                background: hasFail ? 'var(--inset)' : 'var(--ink)',
                color: hasFail ? 'var(--ink-3)' : 'var(--paper)',
                fontSize: 12.5, fontWeight: 500,
                cursor: hasFail ? 'not-allowed' : 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }} title={hasFail ? 'Validation issues must be resolved first' : 'Approve and start the 14-day loan'}>
              <Ico.check/> {hasFail ? 'Cannot approve' : 'Approve pickup'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FactRow({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
      <span className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </span>
      <span style={{
        fontSize: 12, color: 'var(--ink)', textAlign: 'right',
        fontFamily: mono ? 'var(--mono)' : 'inherit',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0,
      }}>{value}</span>
    </div>
  );
}

function ChecklistBlock({ title, rows }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ink-2)', marginBottom: 8 }}>
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {rows.map((r, i) => <ChecklistRow2 key={i} {...r}/>)}
      </div>
    </div>
  );
}

// Numbered step shell used in the Circulation desk's "borrow" / "return" flows
function Step({ n, title, complete, last, children }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '32px 1fr', gap: 16,
      paddingBottom: last ? 0 : 20, position: 'relative',
    }}>
      {!last && (
        <span style={{
          position: 'absolute', left: 15, top: 32, bottom: 0, width: 1,
          background: 'var(--line)',
        }}/>
      )}
      <span style={{
        width: 32, height: 32, borderRadius: '50%',
        background: complete ? 'var(--moss)' : 'var(--ink)',
        color: complete ? '#FFF' : 'var(--paper)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600,
        flexShrink: 0, position: 'relative', zIndex: 1,
      }}>
        {complete ? <Ico.check/> : n}
      </span>
      <div style={{ minWidth: 0 }}>
        <div style={{
          fontSize: 14.5, fontWeight: 500, color: 'var(--ink)', marginBottom: 12,
          lineHeight: 1.3,
        }}>{title}</div>
        {children}
      </div>
    </div>
  );
}

// Tiny stat block — used inline (member context, totals)
function MiniStat({ label, value }) {
  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)' }}>{value}</div>
    </div>
  );
}

// Compact validation row used in the Circulation right rail
function Check({ ok, warn, label, sub }) {
  const color = warn ? 'var(--amber)' : 'var(--moss)';
  const bg    = warn ? 'var(--amber-tint)' : 'var(--moss-tint)';
  const Icon  = warn ? Ico.warn : Ico.check;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '6px 0' }}>
      <span style={{
        width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
        background: bg, color, marginTop: 1,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon/>
      </span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink)' }}>{label}</div>
        {sub && <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2, lineHeight: 1.4 }}>{sub}</div>}
      </div>
    </div>
  );
}

function ChecklistRow2({ tone, label, sub, mono }) {
  const config = {
    ok:   { bg: 'var(--moss-tint)',  fg: 'var(--moss)',  icon: 'check' },
    warn: { bg: 'var(--amber-tint)', fg: 'var(--amber)', icon: 'warn'  },
    fail: { bg: 'var(--stamp-tint)', fg: 'var(--stamp)', icon: 'close' },
  }[tone] || { bg: 'var(--inset)', fg: 'var(--ink-3)', icon: 'check' };
  const Icon = Ico[config.icon] || Ico.check;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span style={{
        width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
        background: config.bg, color: config.fg,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        marginTop: 1,
      }}><Icon/></span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--ink)', fontFamily: mono ? 'var(--mono)' : 'inherit' }}>
          {label}
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2, lineHeight: 1.4 }}>{sub}</div>
      </div>
    </div>
  );
}

Object.assign(window, { OverviewSection, CirculationSection, cardStyle });
