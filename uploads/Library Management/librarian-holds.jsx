// Librarian sections: Holds queue + Overdue

function HoldsSection() {
  const [selected, setSelected] = React.useState('b06');
  const book = BookOf(selected);
  const queue = QUEUES.find(q => q.bookId === selected)?.queue || [];

  return (
    <div style={{ padding: '28px 32px 60px', display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24 }}>
      {/* Books with active queues */}
      <aside>
        <div className="eyebrow" style={{ marginBottom: 12 }}>Books with active queues</div>
        <div style={{
          background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10,
          overflow: 'hidden',
        }}>
          {QUEUES.map((q, i) => {
            const b = BookOf(q.bookId);
            const active = selected === q.bookId;
            const hasReady = q.queue.some(x => x.status === 'ReadyForPickup');
            return (
              <button key={q.bookId} onClick={() => setSelected(q.bookId)} style={{
                width: '100%', textAlign: 'left',
                display: 'grid', gridTemplateColumns: '40px 1fr auto', gap: 12, alignItems: 'center',
                padding: '14px 16px', cursor: 'pointer',
                background: active ? 'var(--inset)' : 'var(--card)',
                borderTop: i ? '1px solid var(--line)' : 0, border: 'none', color: 'inherit',
                borderLeft: active ? '3px solid var(--ink)' : '3px solid transparent',
              }}>
                <Cover book={b} w={32} h={48}/>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {q.queue.length} in queue
                    {hasReady && <span style={{ color: 'var(--forest)', fontWeight: 500 }}>· 1 ready</span>}
                  </div>
                </div>
                <span className="mono" style={{
                  fontSize: 11, color: 'var(--ink-3)',
                  background: 'var(--inset)', padding: '2px 7px', borderRadius: 999,
                }}>{q.queue.length}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Queue detail */}
      <div>
        <div style={{ display: 'flex', gap: 24, padding: '20px 24px', background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12, marginBottom: 20 }}>
          <Cover book={book} w={88} h={132}/>
          <div style={{ flex: 1 }}>
            <div className="eyebrow">{book.category} · {book.year}</div>
            <h2 className="display" style={{ fontSize: 32, margin: '4px 0 6px', lineHeight: 1 }}>{book.title}</h2>
            <div style={{ fontFamily: 'var(--display)', fontStyle: 'italic', color: 'var(--ink-2)', fontSize: 16, marginBottom: 12 }}>
              by {book.author}
            </div>
            <div style={{ display: 'flex', gap: 20, fontSize: 13 }}>
              <div><span style={{ color: 'var(--ink-3)' }}>Copies</span> <span className="mono num">{book.available} / {book.copies}</span></div>
              <div><span style={{ color: 'var(--ink-3)' }}>Queue</span> <span className="mono num">{queue.length}</span></div>
              <div><span style={{ color: 'var(--ink-3)' }}>Avg wait</span> <span className="mono num">11d</span></div>
              <div><span style={{ color: 'var(--ink-3)' }}>Next expiry</span> <span className="mono">May 16, 19:00</span></div>
            </div>
          </div>
        </div>

        {/* Queue visualization */}
        <div style={{
          background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12, padding: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 18 }}>
            <h3 className="display" style={{ fontSize: 22, margin: 0 }}>First-Come-First-Serve queue</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button style={btnGhost}><Ico.send/> Notify next</button>
              <button style={btnPrimary}><Ico.plus/> Add member</button>
            </div>
          </div>

          {/* Queue rail */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {queue.map((q, i) => {
              const m = MemberOf(q.memberId);
              const ready = q.status === 'ReadyForPickup';
              const expiry = ready ? '23h 12m' : null;
              return (
                <div key={q.memberId} style={{
                  display: 'grid', gridTemplateColumns: '40px 40px 1fr 200px 140px 32px',
                  gap: 14, alignItems: 'center',
                  padding: '14px 16px',
                  background: ready ? 'var(--forest-tint)' : 'var(--inset)',
                  borderRadius: 10,
                  border: ready ? '1px solid var(--forest)' : '1px solid transparent',
                }}>
                  <div className="display num" style={{ fontSize: 30, color: ready ? 'var(--forest)' : 'var(--ink-3)', textAlign: 'center', lineHeight: 1 }}>
                    {i + 1}
                  </div>
                  <Avatar member={m} size={36}/>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{m.name}</div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>
                      {m.card} · queued {q.since}
                    </div>
                  </div>
                  <div>
                    {ready ? <Pill tone="ready">Ready for pickup</Pill> : <Pill tone="waiting">Waiting</Pill>}
                  </div>
                  <div>
                    {expiry ? (
                      <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>
                        Expires in <span className="mono" style={{ color: 'var(--stamp)', fontWeight: 500 }}>{expiry}</span>
                      </div>
                    ) : (
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>est. {7 + i*4}d wait</div>
                    )}
                  </div>
                  <button style={{
                    width: 28, height: 28, borderRadius: 6, border: 0, background: 'transparent',
                    color: 'var(--ink-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>⋯</button>
                </div>
              );
            })}
          </div>

          {/* Lifecycle diagram */}
          <div style={{
            marginTop: 24, padding: '18px 20px', background: 'var(--inset)',
            borderRadius: 10, border: '1px dashed var(--line-strong)',
          }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Reservation lifecycle</div>
            <Lifecycle stages={[
              { label: 'Waiting',   tone: 'waiting' },
              { label: 'Ready',     tone: 'ready', active: true },
              { label: 'Picked up', tone: 'borrowed' },
              { label: 'Completed', tone: 'neutral' },
              { label: 'Expired',   tone: 'overdue', branch: true },
            ]}/>
          </div>
        </div>
      </div>
    </div>
  );
}

const btnGhost = {
  padding: '8px 14px', borderRadius: 8, border: '1px solid var(--line)',
  background: 'transparent', color: 'var(--ink-2)', fontSize: 12.5, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500,
};
const btnPrimary = {
  padding: '8px 14px', borderRadius: 8, border: 0,
  background: 'var(--ink)', color: 'var(--paper)', fontSize: 12.5, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500,
};

function Lifecycle({ stages }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
      {stages.map((s, i) => {
        const toneMap = {
          waiting: ['var(--inset)', 'var(--ink-3)'],
          ready: ['var(--forest)', 'var(--paper)'],
          borrowed: ['var(--amber-tint)', 'var(--amber)'],
          neutral: ['var(--inset)', 'var(--ink-3)'],
          overdue: ['var(--stamp-tint)', 'var(--stamp)'],
        };
        const [bg, fg] = toneMap[s.tone];
        return (
          <React.Fragment key={i}>
            <div style={{
              padding: '7px 14px', borderRadius: 999,
              background: bg, color: fg,
              fontSize: 12, fontWeight: 500,
              border: s.active ? '2px solid var(--forest)' : '2px solid transparent',
              boxShadow: s.active ? '0 0 0 4px var(--forest-tint)' : 'none',
              marginTop: s.branch ? -28 : 0,
            }}>{s.label}</div>
            {i < stages.length - 1 && !stages[i+1].branch && (
              <div style={{ width: 22, height: 1, background: 'var(--line-strong)' }}/>
            )}
            {i < stages.length - 1 && stages[i+1].branch && (
              <div style={{ width: 22, position: 'relative', height: 32 }}>
                <div style={{ position: 'absolute', top: 16, left: 0, width: 22, height: 1, background: 'var(--line-strong)' }}/>
                <div style={{ position: 'absolute', top: 0, left: 11, height: 16, width: 1, background: 'var(--line-strong)' }}/>
                <div style={{ position: 'absolute', top: 0, left: 11, width: 11, height: 1, background: 'var(--line-strong)' }}/>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Overdue & fines
// ─────────────────────────────────────────────────────────────
function OverdueSection() {
  const totalFines = OVERDUE.reduce((s, o) => s + o.fine, 0);
  return (
    <div style={{ padding: '28px 32px 60px' }}>
      {/* Hero stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: 16, marginBottom: 28 }}>
        <div style={{
          background: 'var(--stamp)', color: '#FFF',
          borderRadius: 12, padding: 24, position: 'relative', overflow: 'hidden',
        }}>
          <div className="eyebrow" style={{ color: '#F4DDD8' }}>Total accrued fines · today</div>
          <div className="display num" style={{ fontSize: 64, lineHeight: 1, marginTop: 8 }}>${totalFines}.00</div>
          <div style={{ fontSize: 13, color: '#F4DDD8', marginTop: 8 }}>
            {OVERDUE.length} overdue items · {new Set(OVERDUE.map(o=>o.memberId)).size} members affected
          </div>
          <div style={{ position: 'absolute', right: -10, top: 10, transform: 'rotate(8deg)', opacity: 0.18 }}>
            <Stamp color="#FFF" size={16}>overdue · 14</Stamp>
          </div>
        </div>
        <div style={cardStyle}>
          <div className="eyebrow">Avg. days overdue</div>
          <div className="display num" style={{ fontSize: 44, marginTop: 6 }}>6.3</div>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 6 }}>vs. 4.8 last week</div>
        </div>
        <div style={cardStyle}>
          <div className="eyebrow">Reminders sent</div>
          <div className="display num" style={{ fontSize: 44, marginTop: 6 }}>9 <span style={{ fontSize: 18, color: 'var(--ink-3)' }}>/ 14</span></div>
          <button style={{ ...btnGhost, marginTop: 10, width: '100%', justifyContent: 'center' }}>
            <Ico.send/> Send remaining 5
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden',
      }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <h2 className="display" style={{ fontSize: 22, margin: 0 }}>Overdue items</h2>
          <span className="mono" style={{ color: 'var(--ink-3)', fontSize: 13 }}>{OVERDUE.length}</span>
          <div style={{ flex: 1 }}/>
          <div style={{ display: 'flex', gap: 6 }}>
            <button style={btnGhost}>Export CSV</button>
            <button style={btnGhost}><Ico.filter/> Filter</button>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '36px 2.4fr 2.2fr 1fr 1fr 1fr 1.4fr',
          gap: 16, padding: '12px 20px',
          fontSize: 11, fontFamily: 'var(--sans)', fontWeight: 500,
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--ink-3)',
          background: 'var(--inset)', borderBottom: '1px solid var(--line)',
        }}>
          <div></div>
          <div>Member</div>
          <div>Title</div>
          <div>Was due</div>
          <div>Days late</div>
          <div>Fine</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>

        {OVERDUE.map((o, i) => {
          const m = MemberOf(o.memberId);
          const b = BookOf(o.bookId);
          const severity = o.days >= 10 ? 'severe' : o.days >= 5 ? 'high' : 'mild';
          return (
            <div key={i} style={{
              display: 'grid',
              gridTemplateColumns: '36px 2.4fr 2.2fr 1fr 1fr 1fr 1.4fr',
              gap: 16, padding: '14px 20px',
              alignItems: 'center',
              borderTop: i ? '1px solid var(--line)' : 0,
            }}>
              <div style={{
                width: 4, height: 36, borderRadius: 2, marginLeft: 4,
                background: severity === 'severe' ? 'var(--stamp)' : severity === 'high' ? 'var(--amber)' : 'var(--ink-4)',
              }}/>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <Avatar member={m} size={32}/>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>{m.name}</div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>{m.card}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <Cover book={b} w={28} h={42}/>
                <div style={{ minWidth: 0, overflow: 'hidden' }}>
                  <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{b.author}</div>
                </div>
              </div>
              <div className="mono" style={{ fontSize: 12.5 }}>{o.dueDate}</div>
              <div>
                <Pill tone={severity === 'severe' ? 'overdue' : severity === 'high' ? 'warn' : 'waiting'}>
                  {o.days}d
                </Pill>
              </div>
              <div className="display num" style={{ fontSize: 20 }}>${o.fine}</div>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                <button style={btnGhost}><Ico.send/> Remind</button>
                <button style={btnGhost}>Waive</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

Object.assign(window, { HoldsSection, OverdueSection });
