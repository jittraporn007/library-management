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
  const [mode, setMode] = React.useState('borrow'); // borrow | return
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
    <div style={{ padding: '28px 32px 60px', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24, position: 'relative' }}>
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
          {['borrow','return'].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              padding: '8px 22px', borderRadius: 7, border: 0,
              background: mode === m ? 'var(--ink)' : 'transparent',
              color: mode === m ? 'var(--paper)' : 'var(--ink-2)',
              fontSize: 13, fontWeight: 500, cursor: 'pointer', textTransform: 'capitalize',
            }}>{m === 'borrow' ? 'Check out' : 'Return'}</button>
          ))}
        </div>

        {/* Step 1: member */}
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
      </div>

      {/* Right column — member context */}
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

      {/* Confirmation modal */}
      {confirmation && (
        <ConfirmationModal data={confirmation} onClose={closeConfirmation}/>
      )}
    </div>
  );
}

// Map barcode/text → book.
// Heuristics: known codes → fixed mapping; otherwise fuzzy match by title/author.
function resolveBarcode(code) {
  const known = {
    'AB-29104': 'b03', 'AB-19223': 'b08', 'AB-12042': 'b05',
    'AB-44521': 'b11', 'AB-83012': 'b07', 'AB-67120': 'b06',
    'AB-55512': 'b02', 'AB-30099': 'b09', 'AB-71400': 'b04',
  };
  if (known[code]) return BookOf(known[code]);

  const q = code.toLowerCase();
  const fuzzy = BOOKS.find(b =>
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    (b.isbn || '').replace(/[-\s]/g,'').toLowerCase().includes(q.replace(/[-\s]/g,''))
  );
  if (fuzzy) return fuzzy;

  // If it looks like a barcode (AB-#####), invent a deterministic mapping
  if (/^[A-Z]{2}-\d{5}$/.test(code)) {
    const n = parseInt(code.slice(-5), 10);
    return BOOKS[n % BOOKS.length];
  }
  return null;
}

function ConfirmationModal({ data, onClose }) {
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const { mode, member, items, dueDate, totalFine, ref } = data;
  const title = mode === 'borrow' ? 'Checkout complete' : 'Return complete';

  return (
    <>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0, zIndex: 60,
        background: shown ? 'rgba(15,14,12,.45)' : 'transparent',
        backdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        WebkitBackdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        transition: 'background-color 240ms var(--ease-out), backdrop-filter 240ms var(--ease-out)',
      }}/>
      <div style={{
        position: 'absolute', inset: 0, zIndex: 61,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24, pointerEvents: 'none',
      }}>
        <div style={{
          width: 520, maxWidth: '100%', background: 'var(--surface)',
          border: '1px solid var(--line)', borderRadius: 16,
          boxShadow: '0 24px 60px -20px rgba(0,0,0,.30)',
          pointerEvents: 'auto',
          transform: shown ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
          opacity: shown ? 1 : 0,
          transition: 'opacity 240ms var(--ease-out), transform 240ms var(--ease-out)',
          overflow: 'hidden',
        }}>
          <div style={{ padding: '24px 24px 18px' }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%',
              background: 'var(--moss-tint)', color: 'var(--moss)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 14,
              animation: 'pillIn 320ms var(--ease-out) both',
            }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className="display" style={{ margin: 0, fontSize: 26, color: 'var(--ink)' }}>{title}</h2>
            <p style={{ margin: '8px 0 0', color: 'var(--ink-2)', fontSize: 14, lineHeight: 1.5 }}>
              {mode === 'borrow'
                ? <>{items.length} title{items.length === 1 ? '' : 's'} checked out to <strong style={{ color: 'var(--ink)' }}>{member.name}</strong>. Due back <strong style={{ color: 'var(--ink)' }}>{dueDate}</strong>.</>
                : <>{items.length} return{items.length === 1 ? '' : 's'} logged for <strong style={{ color: 'var(--ink)' }}>{member.name}</strong>{totalFine > 0 ? <> · <strong style={{ color: 'var(--stamp)' }}>${totalFine}.00</strong> in late fees</> : null}.</>
              }
            </p>
          </div>

          <div style={{ padding: '0 24px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {items.map((it, i) => {
              const b = BookOf(it.bookId);
              return (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '32px 1fr auto', gap: 12,
                  alignItems: 'center', padding: '8px 0',
                  borderTop: i ? '1px solid var(--line)' : 0,
                }}>
                  <Cover book={b} w={26} h={38}/>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{it.barcode}</div>
                  </div>
                  {mode === 'return' && it.fine ? (
                    <span className="mono" style={{ fontSize: 12, color: 'var(--stamp)', fontWeight: 600 }}>+ ${it.fine}</span>
                  ) : (
                    <Ico.check style={{ color: 'var(--moss)' }}/>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{
            padding: '12px 24px',
            background: 'var(--inset)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>Receipt {ref}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={onClose} style={{
                height: 36, padding: '0 14px', borderRadius: 8,
                background: 'transparent', border: '1px solid var(--line-strong)',
                color: 'var(--ink-2)', fontSize: 13, fontWeight: 500, cursor: 'pointer',
              }}>Email receipt</button>
              <button onClick={onClose} style={{
                height: 36, padding: '0 18px', borderRadius: 8, border: 0,
                background: 'var(--ink)', color: 'var(--paper)',
                fontSize: 13, fontWeight: 500, cursor: 'pointer',
              }}>Done</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function MiniStat({ label, value }) {
  return (
    <div>
      <div className="eyebrow" style={{ color: 'var(--feature-sub)', marginBottom: 2 }}>{label}</div>
      <div className="mono num" style={{ fontSize: 16, fontWeight: 500 }}>{value}</div>
    </div>
  );
}

function Step({ n, title, complete, last, children }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '32px 1fr', gap: 16, paddingBottom: last ? 0 : 20, position: 'relative' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: complete ? 'var(--moss)' : 'var(--ink)', color: 'var(--paper)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 500,
        }}>{complete ? <Ico.check/> : n}</div>
        {!last && <div style={{ width: 1, flex: 1, background: 'var(--line)', marginTop: 6 }}/>}
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="display" style={{ fontSize: 18, marginBottom: 12 }}>{title}</div>
        {children}
      </div>
    </div>
  );
}

function Check({ ok, warn, label, sub }) {
  const color = warn ? 'var(--amber)' : 'var(--moss)';
  const bg = warn ? 'var(--amber-tint)' : 'var(--moss-tint)';
  return (
    <div style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--line)', alignItems: 'flex-start' }}>
      <div style={{
        width: 22, height: 22, borderRadius: '50%', background: bg, color,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto',
      }}>{warn ? <Ico.warn style={{width:14,height:14}}/> : <Ico.check style={{width:14,height:14}}/>}</div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{label}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

Object.assign(window, { OverviewSection, CirculationSection, cardStyle });
