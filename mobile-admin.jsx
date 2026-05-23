// Mobile Admin — bottom-tab app for the Admin role.
// Screens: home (system pulse), users (list + role/status), rules (compact toggles + steppers), audit (feed).

function MobileAdmin() {
  const [tab, setTab] = React.useState('home');
  const [aiOpen, setAiOpen] = React.useState(false);
  const [users, setUsers] = React.useState(ADMIN_USERS);
  const [rules, setRules] = React.useState(DEFAULT_RULES);
  const [selectedUserId, setSelectedUserId] = React.useState(null);
  const [toast, setToast] = React.useState(null);

  const selectedUser = users.find(u => u.id === selectedUserId);

  const flash = (t) => {
    setToast(t);
    setTimeout(() => setToast(curr => curr === t ? null : curr), 2800);
  };
  const updateUser = (id, patch) => {
    const before = users.find(u => u.id === id);
    if (!before) return;
    setUsers(arr => arr.map(u => u.id === id ? { ...u, ...patch } : u));
    const changes = Object.entries(patch)
      .filter(([k, v]) => before[k] !== v)
      .map(([k, v]) => `${k} → ${v}`).join(' · ');
    if (changes) flash({ tone: 'ok', text: `Saved · ${changes}` });
  };
  const deleteUser = (id) => {
    const before = users.find(u => u.id === id);
    if (!before) return;
    setUsers(arr => arr.filter(u => u.id !== id));
    setSelectedUserId(null);
    flash({ tone: 'warn', text: `Deleted ${before.name}` });
  };

  return (
    <IOSDevice title="Athenæum · Admin" dark>
      <div className="athenaeum theme-dark mobile-touch" style={{
        width: '100%', height: '100%',
        display: 'flex', flexDirection: 'column',
        background: 'var(--paper)', position: 'relative',
      }}>
        <div key={tab + (selectedUserId || '')} className="mobile-screen" style={{
          flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0,
        }}>
          {selectedUser
            ? <MA_UserDetail u={selectedUser} onBack={() => setSelectedUserId(null)}
                onUpdate={updateUser} onDelete={deleteUser}/>
            : <>
                {tab === 'home'  && <MA_Home onAI={() => setAiOpen(true)} users={users} rules={rules}/>}
                {tab === 'users' && <MA_Users users={users} onOpenUser={setSelectedUserId}/>}
                {tab === 'rules' && <MA_Rules rules={rules} setRules={setRules}/>}
                {tab === 'audit' && <MA_Audit/>}
              </>}
        </div>
        {!selectedUser && <MA_TabBar tab={tab} setTab={setTab}/>}
        {toast && (
          <div style={{
            position: 'absolute', top: 56, left: 16, right: 16, zIndex: 70,
            padding: '10px 14px', borderRadius: 10,
            background: 'var(--ink)', color: 'var(--paper)',
            fontSize: 12.5, fontWeight: 500,
            display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 12px 28px -10px rgba(0,0,0,.35)',
            animation: 'pillIn 220ms var(--ease-out) both',
          }}>
            <span style={{
              width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
              background: toast.tone === 'warn' ? 'var(--stamp)' : 'var(--moss)', color: '#FFF',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {toast.tone === 'warn' ? <Ico.warn/> : <Ico.check/>}
            </span>
            <span style={{ flex: 1 }}>{toast.text}</span>
          </div>
        )}
        <AIPanel open={aiOpen} setOpen={setAiOpen} context="librarian"/>
      </div>
    </IOSDevice>
  );
}

// ─────────────────────────────────────────────────────────────
// Tab bar
// ─────────────────────────────────────────────────────────────
function MA_TabBar({ tab, setTab }) {
  const tabs = [
    { id: 'home',  label: 'Pulse',  icon: Ico.chart   },
    { id: 'users', label: 'Users',  icon: Ico.queue   },
    { id: 'rules', label: 'Rules',  icon: Ico.settings },
    { id: 'audit', label: 'Audit',  icon: Ico.clock   },
  ];
  return (
    <nav style={{
      borderTop: '1px solid var(--line)',
      background: 'var(--surface)',
      display: 'flex', padding: '10px 12px 18px',
      flexShrink: 0,
    }}>
      {tabs.map(t => {
        const active = tab === t.id;
        const Icon = t.icon;
        return (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '6px 4px', border: 0, background: 'transparent',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            color: active ? 'var(--plum)' : 'var(--ink-3)',
            cursor: 'pointer',
          }}>
            <Icon/>
            <span style={{ fontSize: 10.5, fontWeight: active ? 600 : 500, letterSpacing: '0.02em' }}>{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────
// HOME — system pulse
// ─────────────────────────────────────────────────────────────
function MA_Home({ onAI, users, rules }) {
  const memberCount = users.filter(u => u.role === 'Member').length;
  const staffCount  = users.filter(u => u.role === 'Librarian').length;
  const suspended   = users.filter(u => u.status === 'Suspended').length;
  const todayEvents = ADMIN_AUDIT.filter(a => a.ts.startsWith('2026-05-15'));

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '8px 20px 24px' }}>
      <header style={{ marginTop: 8, marginBottom: 18 }}>
        <div className="mono" style={{ fontSize: 10, color: '#A78BFA', letterSpacing: '0.1em' }}>
          ADMIN · MAY 15
        </div>
        <h1 className="display-i" style={{
          fontSize: 30, margin: '8px 0 0', lineHeight: 1.15, color: 'var(--ink)',
        }}>
          Good afternoon,<br/>
          <span style={{ fontStyle: 'italic' }}>Akira</span>
        </h1>
      </header>

      {/* System pulse card */}
      <div style={{
        background: 'var(--feature-bg)', color: 'var(--feature-fg)',
        borderRadius: 14, padding: '18px 18px 16px',
        marginBottom: 18,
      }}>
        <div className="mono" style={{ fontSize: 10, color: '#A78BFA', letterSpacing: '0.08em' }}>
          SYSTEM PULSE
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 8 }}>
          <span className="display" style={{ fontSize: 40, color: '#FAFAFA', lineHeight: 1 }}>99.97</span>
          <span style={{ fontSize: 12, color: '#847E73' }}>% uptime · 30d</span>
        </div>
        <div style={{
          marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12,
          paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.08)',
        }}>
          <MA_PulseStat label="Users" value={users.length}/>
          <MA_PulseStat label="Borrows" value={users.reduce((s,u)=>s+u.borrows,0)}/>
          <MA_PulseStat label="Audit · today" value={todayEvents.length}/>
        </div>
      </div>

      {/* Attention card — suspended accounts */}
      {suspended > 0 && (
        <div style={{
          background: 'var(--stamp-tint)', borderRadius: 12,
          padding: 16, marginBottom: 18,
          display: 'flex', gap: 12, alignItems: 'flex-start',
        }}>
          <span style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'var(--stamp)', color: '#FFF',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}><Ico.warn/></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
              {suspended} account{suspended === 1 ? '' : 's'} suspended
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 3, lineHeight: 1.45 }}>
              Pending review. Members cannot borrow but may return books.
            </div>
          </div>
          <button style={{
            padding: '6px 10px', borderRadius: 6, border: 0,
            background: 'var(--stamp)', color: '#FFF',
            fontSize: 11.5, fontWeight: 500, cursor: 'pointer', flexShrink: 0,
          }}>Review</button>
        </div>
      )}

      {/* Policy summary */}
      <div style={{
        background: 'var(--card)', border: '1px solid var(--line)',
        borderRadius: 12, padding: 16, marginBottom: 18,
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
          <div className="eyebrow">Current policy</div>
          <span className="mono" style={{ fontSize: 10, color: 'var(--ink-3)' }}>v1.4</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <MA_PolicyLine k="Borrow duration"   v={`${rules.borrowDays} days`}/>
          <MA_PolicyLine k="Fine / day"        v={'$' + rules.finePerDay.toFixed(2)}/>
          <MA_PolicyLine k="Pickup window"     v={`${rules.borrowRequestExpireHours}h`}/>
          <MA_PolicyLine k="Max pending"       v={rules.maxPendingBorrowRequests}/>
          <MA_PolicyLine k="Renewals × days"   v={`${rules.maxRenewals} × ${rules.renewExtendDays}d`}/>
          <MA_PolicyLine k="Reservation expiry" v={`${rules.reservationExpireHours}h`}/>
        </div>
      </div>

      {/* Quick AI chat button */}
      <button onClick={onAI} style={{
        width: '100%', padding: '14px 16px', borderRadius: 12,
        background: 'var(--ink)', color: 'var(--paper)',
        border: 0, cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left',
      }}>
        <span style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'var(--paper)', color: 'var(--ink)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}><Ico.sparkle/></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="display-i" style={{ fontSize: 16, lineHeight: 1.2 }}>Ask Athenæum</div>
          <div style={{ fontSize: 11, color: '#B8B0A0', marginTop: 2 }}>Summarize system usage, audit trends…</div>
        </div>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M6 4l4 4-4 4"/>
        </svg>
      </button>
    </div>
  );
}

function MA_PulseStat({ label, value }) {
  return (
    <div>
      <div className="mono" style={{ fontSize: 9.5, color: '#847E73', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </div>
      <div className="display" style={{ fontSize: 20, color: '#FAFAFA', marginTop: 3, lineHeight: 1 }}>
        {value}
      </div>
    </div>
  );
}

function MA_PolicyLine({ k, v }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      paddingBottom: 6, borderBottom: '1px solid var(--line)',
    }}>
      <span style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{k}</span>
      <span className="mono" style={{ fontSize: 12.5, color: 'var(--ink)', fontWeight: 500 }}>{v}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────────────────────
function MA_Users({ users, onOpenUser }) {
  const [q, setQ] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('All');

  const filtered = users.filter(u => {
    if (roleFilter !== 'All' && u.role !== roleFilter) return false;
    if (q.trim()) {
      const ql = q.toLowerCase();
      return u.name.toLowerCase().includes(ql) || u.email.toLowerCase().includes(ql);
    }
    return true;
  });

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <div style={{ padding: '8px 20px 16px' }}>
        <h1 className="display-i" style={{ fontSize: 28, margin: '8px 0 12px', color: 'var(--ink)' }}>
          Users
        </h1>
        <div style={{ position: 'relative', marginBottom: 10 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
            <Ico.search/>
          </span>
          <input
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search by name or email"
            style={{
              width: '100%', height: 40, padding: '0 14px 0 40px', borderRadius: 10,
              border: '1px solid var(--line)', background: 'var(--card)',
              color: 'var(--ink)', fontSize: 14, outline: 'none', boxSizing: 'border-box',
              fontFamily: 'inherit',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
          {['All', 'Member', 'Librarian', 'Admin'].map(r => {
            const active = roleFilter === r;
            return (
              <button key={r} onClick={() => setRoleFilter(r)} style={{
                padding: '5px 12px', borderRadius: 999,
                border: '1px solid ' + (active ? 'var(--ink)' : 'var(--line)'),
                background: active ? 'var(--ink)' : 'transparent',
                color: active ? 'var(--paper)' : 'var(--ink-2)',
                fontSize: 12, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
              }}>{r}</button>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 20px 12px' }}>
        <div style={{
          background: 'var(--card)', border: '1px solid var(--line)',
          borderRadius: 12, overflow: 'hidden',
        }}>
          {filtered.map((u, i) => (
            <MA_UserRow key={u.id} u={u} onClick={() => onOpenUser(u.id)} last={i === filtered.length - 1}/>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--ink-3)', fontSize: 13 }}>
              No users match these filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MA_UserRow({ u, onClick, last }) {
  const statusTone = u.status === 'Active' ? 'var(--moss)'
                   : u.status === 'Suspended' ? 'var(--stamp)' : 'var(--ink-3)';
  return (
    <button onClick={onClick} style={{
      width: '100%', textAlign: 'left',
      padding: '14px 14px', border: 0,
      background: 'transparent',
      borderBottom: last ? 0 : '1px solid var(--line)',
      cursor: 'pointer',
      display: 'grid', gridTemplateColumns: '40px 1fr auto', gap: 12, alignItems: 'center',
    }}>
      <span style={{
        width: 40, height: 40, borderRadius: '50%',
        background: u.avatar, color: '#FFF',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12.5, fontWeight: 500, flexShrink: 0,
      }}>{u.initials}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)' }}>{u.name}</span>
          {u.isYou && (
            <span className="mono" style={{ fontSize: 9, padding: '1px 4px', borderRadius: 3,
              background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em' }}>YOU</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
          <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>{u.role}</span>
          <span style={{ width: 3, height: 3, borderRadius: '50%', background: 'var(--line-strong)' }}/>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: statusTone }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: statusTone }}/>
            {u.status}
          </span>
        </div>
      </div>
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="var(--ink-3)" strokeWidth="1.6">
        <path d="M6 4l4 4-4 4"/>
      </svg>
    </button>
  );
}

function MA_UserDetail({ u, onBack, onUpdate, onDelete }) {
  const [draft, setDraft] = React.useState({ role: u.role, status: u.status });
  React.useEffect(() => { setDraft({ role: u.role, status: u.status }); }, [u.id]);
  const dirty = draft.role !== u.role || draft.status !== u.status;
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [typed, setTyped] = React.useState('');
  const canDelete = typed.trim().toLowerCase() === u.name.toLowerCase();
  const [auditOpen, setAuditOpen] = React.useState(false);
  const [auditFilter, setAuditFilter] = React.useState('all');
  const auditByUser    = ADMIN_AUDIT.filter(ev => ev.actor === u.id);
  const auditAboutUser = ADMIN_AUDIT.filter(ev => ev.entity === u.id);
  const auditAll       = ADMIN_AUDIT.filter(ev => ev.actor === u.id || ev.entity === u.id);
  const auditEvents = auditFilter === 'byUser' ? auditByUser
                    : auditFilter === 'aboutUser' ? auditAboutUser
                    : auditAll;
  const auditGrouped = auditEvents.reduce((acc, ev) => {
    const d = ev.ts.slice(0, 10);
    (acc[d] = acc[d] || []).push(ev);
    return acc;
  }, {});

  const onSave = () => {
    const patch = {};
    if (draft.role   !== u.role)   patch.role   = draft.role;
    if (draft.status !== u.status) patch.status = draft.status;
    if (Object.keys(patch).length) onUpdate(u.id, patch);
  };
  const onDiscard = () => setDraft({ role: u.role, status: u.status });

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto', position: 'relative' }}>
      {/* Top bar */}
      <div style={{
        padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '1px solid var(--line)', background: 'var(--surface)',
      }}>
        <button onClick={onBack} style={{
          height: 36, padding: '0 12px 0 8px',
          display: 'inline-flex', alignItems: 'center', gap: 4,
          borderRadius: 999, background: 'var(--card)', color: 'var(--ink)',
          border: '1px solid var(--line-strong)',
          fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
        }}>
          <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
            <path d="M12 4L6 10l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Users
        </button>
        <div style={{ flex: 1 }}/>
        <button style={{
          width: 36, height: 36, borderRadius: 999,
          background: 'var(--card)', border: '1px solid var(--line-strong)',
          color: 'var(--ink-2)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>•••</button>
      </div>

      <div style={{ flex: 1, padding: '20px 20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <span style={{
            width: 56, height: 56, borderRadius: '50%',
            background: u.avatar, color: '#FFF',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 500, flexShrink: 0,
          }}>{u.initials}</span>
          <div style={{ minWidth: 0 }}>
            <h2 className="display-i" style={{ fontSize: 24, margin: 0, color: 'var(--ink)' }}>{u.name}</h2>
            <div style={{ fontSize: 12.5, color: 'var(--ink-2)', marginTop: 2 }}>{u.email}</div>
            <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', marginTop: 4 }}>{u.badge}</div>
          </div>
        </div>

        {/* Role */}
        <div className="eyebrow" style={{ marginBottom: 8 }}>Role</div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 18 }}>
          {['Member','Librarian','Admin'].map(r => {
            const active = draft.role === r;
            const pending = active && draft.role !== u.role;
            return (
              <button key={r} onClick={() => setDraft(d => ({ ...d, role: r }))}
                disabled={u.isYou && r !== 'Admin'}
                style={{
                  flex: 1, padding: '10px 4px', borderRadius: 8,
                  border: '1px solid ' + (active ? (pending ? 'var(--amber)' : 'var(--ink)') : 'var(--line)'),
                  background: active ? (pending ? 'var(--amber)' : 'var(--ink)') : 'transparent',
                  color: active ? (pending ? '#1A1714' : 'var(--paper)') : 'var(--ink-2)',
                  fontSize: 12, fontWeight: 500,
                  cursor: u.isYou && r !== 'Admin' ? 'not-allowed' : 'pointer',
                  opacity: u.isYou && r !== 'Admin' ? 0.5 : 1,
                }}>{r}</button>
            );
          })}
        </div>

        {/* Status */}
        <div className="eyebrow" style={{ marginBottom: 8 }}>Status</div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 18 }}>
          {[
            { v: 'Active',    c: 'var(--moss)' },
            { v: 'Inactive',  c: 'var(--ink-3)' },
            { v: 'Suspended', c: 'var(--stamp)' },
          ].map(s => {
            const active = draft.status === s.v;
            const pending = active && draft.status !== u.status;
            return (
              <button key={s.v} onClick={() => setDraft(d => ({ ...d, status: s.v }))}
                disabled={u.isYou}
                style={{
                  flex: 1, padding: '10px 4px', borderRadius: 8,
                  border: '1px solid ' + (active ? (pending ? 'var(--amber)' : s.c) : 'var(--line)'),
                  background: active ? (pending ? 'var(--amber)' : s.c) : 'transparent',
                  color: active ? (pending ? '#1A1714' : '#FFF') : 'var(--ink-2)',
                  fontSize: 12, fontWeight: 500,
                  cursor: u.isYou ? 'not-allowed' : 'pointer',
                  opacity: u.isYou ? 0.5 : 1,
                }}>{s.v}</button>
            );
          })}
        </div>

        {dirty && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 12px', borderRadius: 10, marginBottom: 16,
            background: 'var(--amber-tint)', border: '1px solid var(--amber)',
            animation: 'pillIn 220ms var(--ease-out) both',
          }}>
            <span style={{ color: 'var(--amber)', flexShrink: 0 }}><Ico.warn/></span>
            <span style={{ flex: 1, fontSize: 11.5, color: 'var(--ink-2)' }}>Unsaved changes</span>
            <button onClick={onDiscard} style={{
              padding: '6px 10px', borderRadius: 6, border: '1px solid var(--line-strong)',
              background: 'transparent', color: 'var(--ink-2)',
              fontSize: 11.5, fontWeight: 500, cursor: 'pointer',
            }}>Discard</button>
            <button onClick={onSave} style={{
              padding: '6px 12px', borderRadius: 6, border: 0,
              background: 'var(--ink)', color: 'var(--paper)',
              fontSize: 11.5, fontWeight: 500, cursor: 'pointer',
            }}>Save</button>
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <MA_DetailStat label="Joined" value={u.joined}/>
          <MA_DetailStat label="Last active" value={u.lastActive}/>
          {u.role === 'Member' && (
            <>
              <MA_DetailStat label="Active borrows" value={u.borrows} tone={u.borrows > 0 ? 'amber' : null}/>
              <MA_DetailStat label="Unpaid fines" value={'$' + u.fines.toFixed(2)} tone={u.fines > 0 ? 'stamp' : null}/>
            </>
          )}
        </div>

        {u.status === 'Suspended' && (
          <div style={{
            marginTop: 16, padding: 12, borderRadius: 10,
            background: 'var(--stamp-tint)', color: 'var(--ink-2)',
            fontSize: 12, lineHeight: 1.5,
            display: 'flex', gap: 8,
          }}>
            <span style={{ color: 'var(--stamp)', flexShrink: 0 }}><Ico.warn/></span>
            <div>
              <strong style={{ color: 'var(--ink)' }}>Suspended.</strong>{' '}
              Borrow and reservation rights are blocked.
            </div>
          </div>
        )}

        {/* Delete action */}
        <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
          <button
            onClick={() => setAuditOpen(true)}
            style={{
              flex: 1,
              padding: '11px 14px', borderRadius: 10,
              border: '1px solid var(--line-strong)',
              background: 'var(--card)', color: 'var(--ink)',
              fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
            <Ico.clock/> Audit log
          </button>
          <button
            onClick={() => !u.isYou && setConfirmDelete(true)}
            disabled={u.isYou}
            style={{
              padding: '11px 14px', borderRadius: 10,
              border: '1px solid ' + (u.isYou ? 'var(--line)' : 'var(--stamp-tint)'),
              background: 'transparent',
              color: u.isYou ? 'var(--ink-4)' : 'var(--stamp)',
              fontSize: 12.5, fontWeight: 500,
              cursor: u.isYou ? 'not-allowed' : 'pointer',
              opacity: u.isYou ? 0.5 : 1,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
            Delete
          </button>
        </div>

        {/* Mobile audit log bottom-sheet */}
        {auditOpen && (
          <>
            <div onClick={() => setAuditOpen(false)} style={{
              position: 'absolute', inset: 0, zIndex: 65,
              background: 'rgba(15,14,12,0.5)', backdropFilter: 'blur(6px)',
            }}/>
            <aside style={{
              position: 'absolute', left: 0, right: 0, bottom: 0, top: 80, zIndex: 66,
              background: 'var(--surface)', borderTopLeftRadius: 18, borderTopRightRadius: 18,
              display: 'flex', flexDirection: 'column',
              boxShadow: '0 -16px 40px -12px rgba(0,0,0,.30)',
              animation: 'sheetIn 280ms cubic-bezier(0.16,1,0.3,1) both',
            }}>
              <div style={{
                paddingTop: 8, display: 'flex', justifyContent: 'center',
              }}>
                <span style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--line-strong)' }}/>
              </div>
              <header style={{
                padding: '10px 18px 14px',
                display: 'flex', alignItems: 'center', gap: 12,
                borderBottom: '1px solid var(--line)',
              }}>
                <span style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: u.avatar, color: '#FFF',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 500, flexShrink: 0,
                }}>{u.initials}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>Audit log</div>
                  <div className="display-i" style={{ fontSize: 17, color: 'var(--ink)', lineHeight: 1.2 }}>
                    {u.name}
                  </div>
                </div>
                <button onClick={() => setAuditOpen(false)} style={{
                  width: 32, height: 32, borderRadius: 8, border: 0,
                  background: 'var(--inset)', color: 'var(--ink-2)',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><Ico.close/></button>
              </header>

              <div style={{
                padding: '10px 18px',
                borderBottom: '1px solid var(--line)',
                display: 'flex', gap: 6, overflowX: 'auto',
              }}>
                {[
                  { id: 'all',       label: 'All',          count: auditAll.length },
                  { id: 'byUser',    label: 'Performed by', count: auditByUser.length },
                  { id: 'aboutUser', label: 'Targeted at',  count: auditAboutUser.length },
                ].map(f => {
                  const active = auditFilter === f.id;
                  return (
                    <button key={f.id} onClick={() => setAuditFilter(f.id)} style={{
                      padding: '5px 11px', borderRadius: 999,
                      border: '1px solid ' + (active ? 'var(--ink)' : 'var(--line)'),
                      background: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--paper)' : 'var(--ink-2)',
                      fontSize: 11.5, fontWeight: 500, cursor: 'pointer',
                      whiteSpace: 'nowrap', flexShrink: 0,
                      display: 'inline-flex', alignItems: 'center', gap: 5,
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
              </div>

              <div style={{ flex: 1, overflow: 'auto', padding: '14px 18px 20px' }}>
                {auditEvents.length === 0 ? (
                  <div style={{ padding: 40, textAlign: 'center', color: 'var(--ink-3)', fontSize: 13 }}>
                    No audit events for this user.
                  </div>
                ) : Object.entries(auditGrouped).map(([date, evs]) => (
                  <div key={date} style={{ marginBottom: 16 }}>
                    <div className="display-i" style={{ fontSize: 13.5, color: 'var(--ink-2)', marginBottom: 6 }}>
                      {date === '2026-05-15' ? 'Today' : date === '2026-05-14' ? 'Yesterday' : date.slice(5)}
                    </div>
                    <div style={{
                      background: 'var(--card)', border: '1px solid var(--line)',
                      borderRadius: 10, overflow: 'hidden',
                    }}>
                      {evs.map((ev, i) => (
                        <MA_AuditRow key={ev.id} ev={ev} last={i === evs.length - 1}/>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </>
        )}
      </div>

      {confirmDelete && (
        <>
          <div onClick={() => setConfirmDelete(false)} style={{
            position: 'absolute', inset: 0, zIndex: 60,
            background: 'rgba(15,14,12,0.5)', backdropFilter: 'blur(6px)',
          }}/>
          <div style={{
            position: 'absolute', left: 16, right: 16, bottom: 16, zIndex: 61,
            background: 'var(--surface)', border: '1px solid var(--line)',
            borderRadius: 16, padding: 20,
            boxShadow: '0 24px 60px -20px rgba(0,0,0,.32)',
            animation: 'pillIn 240ms var(--ease-out) both',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'var(--stamp-tint)', color: 'var(--stamp)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}><Ico.warn/></span>
              <div>
                <div className="eyebrow" style={{ color: 'var(--stamp)' }}>Permanent action</div>
                <div className="display-i" style={{ fontSize: 18, color: 'var(--ink)', lineHeight: 1.2 }}>
                  Delete {u.name}?
                </div>
              </div>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5, marginBottom: 12 }}>
              This removes the account, borrow history, and active reservations.{' '}
              <strong style={{ color: 'var(--ink)' }}>Cannot be undone.</strong>
            </div>
            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.06em', marginBottom: 6 }}>
              TYPE <strong style={{ color: 'var(--ink)' }}>{u.name}</strong> TO CONFIRM
            </div>
            <input
              value={typed}
              onChange={e => setTyped(e.target.value)}
              placeholder={u.name}
              autoFocus
              style={{
                width: '100%', height: 38, padding: '0 12px', borderRadius: 8,
                border: '1px solid var(--line)', background: 'var(--card)',
                fontSize: 13.5, color: 'var(--ink)', outline: 'none',
                fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 14,
              }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setConfirmDelete(false)} style={{
                flex: 1, padding: '10px 14px', borderRadius: 8,
                border: '1px solid var(--line)', background: 'transparent',
                color: 'var(--ink-2)', fontSize: 13, fontWeight: 500, cursor: 'pointer',
              }}>Cancel</button>
              <button
                onClick={() => { setConfirmDelete(false); onDelete && onDelete(u.id); }}
                disabled={!canDelete}
                style={{
                  flex: 1, padding: '10px 14px', borderRadius: 8, border: 0,
                  background: canDelete ? 'var(--stamp)' : 'var(--inset)',
                  color: canDelete ? '#FFF' : 'var(--ink-3)',
                  fontSize: 13, fontWeight: 500,
                  cursor: canDelete ? 'pointer' : 'not-allowed',
                }}>Delete</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function MA_DetailStat({ label, value, tone }) {
  const fg = tone === 'amber' ? 'var(--amber)' : tone === 'stamp' ? 'var(--stamp)' : 'var(--ink)';
  return (
    <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--inset)' }}>
      <div className="mono" style={{ fontSize: 9.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: 13.5, color: fg, fontWeight: 500, marginTop: 3 }}>{value}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// RULES — mobile-compact rule editor
// ─────────────────────────────────────────────────────────────
function MA_Rules({ rules, setRules }) {
  const [draft, setDraft] = React.useState(rules);
  const dirty = JSON.stringify(draft) !== JSON.stringify(rules);
  const set = (k, v) => setDraft(d => ({ ...d, [k]: v }));
  const save = () => setRules(draft);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <header style={{ padding: '8px 20px 16px' }}>
        <h1 className="display-i" style={{ fontSize: 28, margin: '8px 0 6px', color: 'var(--ink)' }}>
          Library rules
        </h1>
        <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.04em' }}>
          v1.4 · TAP TO EDIT
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 20px 20px' }}>
        {/* Borrowing */}
        <MA_RuleGroup title="Borrowing">
          <MA_RuleStepper label="Borrow duration" unit="days"
            value={draft.borrowDays} onChange={v => set('borrowDays', v)} min={1} max={60}/>
          <MA_RuleStepper label="Max books" unit="books"
            value={draft.maxBorrowBooks} onChange={v => set('maxBorrowBooks', v)} min={1} max={20}/>
          <MA_RuleStepper label="Grace period" unit="days"
            value={draft.gracePeriod} onChange={v => set('gracePeriod', v)} min={0} max={7}/>
        </MA_RuleGroup>

        {/* Borrow Now (self-service pickup) */}
        <MA_RuleGroup title="Borrow Now · pickup">
          <MA_RuleStepper label="Pickup window" unit="hrs"
            value={draft.borrowRequestExpireHours} onChange={v => set('borrowRequestExpireHours', v)} min={2} max={96} step={2}/>
          <MA_RuleStepper label="Max pending requests" unit="reqs"
            value={draft.maxPendingBorrowRequests} onChange={v => set('maxPendingBorrowRequests', v)} min={1} max={10}/>
        </MA_RuleGroup>

        {/* Renew */}
        <MA_RuleGroup title="Renew">
          <MA_RuleStepper label="Max renewals" unit={draft.maxRenewals === 1 ? 'time' : 'times'}
            value={draft.maxRenewals} onChange={v => set('maxRenewals', v)} min={0} max={10}/>
          <MA_RuleStepper label="Days per renew" unit="days"
            value={draft.renewExtendDays} onChange={v => set('renewExtendDays', v)} min={1} max={30}/>
          {/* Fixed: overdue cannot be renewed */}
          <div style={{
            padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--inset)',
          }}>
            <span className="mono" style={{
              fontSize: 9.5, padding: '2px 6px', borderRadius: 3,
              background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em',
              flexShrink: 0,
            }}>FIXED</span>
            <span style={{ fontSize: 11.5, color: 'var(--ink-2)', lineHeight: 1.4 }}>
              Overdue loans cannot be renewed
            </span>
          </div>
          {/* Fixed: queue takes priority over renew */}
          <div style={{
            padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--inset)',
          }}>
            <span className="mono" style={{
              fontSize: 9.5, padding: '2px 6px', borderRadius: 3,
              background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em',
              flexShrink: 0,
            }}>FIXED</span>
            <span style={{ fontSize: 11.5, color: 'var(--ink-2)', lineHeight: 1.4 }}>
              Renew blocked when reservation is queued
            </span>
          </div>
        </MA_RuleGroup>

        {/* Fines */}
        <MA_RuleGroup title="Fines">
          <MA_RuleStepper label="Fine per day" unit="USD" prefix="$"
            value={draft.finePerDay} onChange={v => set('finePerDay', v)} min={0} max={5} step={0.25}/>
          <MA_RuleStepper label="Max fine" unit="USD" prefix="$"
            value={draft.maxFineAmount} onChange={v => set('maxFineAmount', v)} min={5} max={100} step={5}/>
          <MA_ToggleRow label="Allow borrow with unpaid fine"
            value={draft.allowBorrowWithUnpaidFine}
            onChange={v => set('allowBorrowWithUnpaidFine', v)}/>
        </MA_RuleGroup>

        {/* Reservations */}
        <MA_RuleGroup title="Reservations">
          <MA_RuleStepper label="Pickup expiry" unit="hrs"
            value={draft.reservationExpireHours} onChange={v => set('reservationExpireHours', v)} min={2} max={72} step={2}/>
          <MA_RuleStepper label="Max active" unit="holds"
            value={draft.maxActiveReservations} onChange={v => set('maxActiveReservations', v)} min={1} max={10}/>
          <MA_ToggleRow label="Prevent duplicate reservations"
            value={draft.preventDuplicateReservation}
            onChange={v => set('preventDuplicateReservation', v)}/>
          <MA_ToggleRow label="Block reservation while fine unpaid"
            value={draft.blockReservationOnFine}
            onChange={v => set('blockReservationOnFine', v)}/>
        </MA_RuleGroup>
      </div>

      {/* Save bar */}
      <div style={{
        padding: '12px 20px 18px', background: 'var(--surface)',
        borderTop: '1px solid var(--line)',
        display: 'flex', gap: 8, alignItems: 'center',
      }}>
        <div style={{ flex: 1 }}>
          {dirty ? (
            <div style={{ fontSize: 12, color: 'var(--amber)', fontWeight: 500 }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--amber)', display: 'inline-block', marginRight: 6 }}/>
              Unsaved changes
            </div>
          ) : (
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
              Last edited May 13 · Akira
            </div>
          )}
        </div>
        <button onClick={save} disabled={!dirty} style={{
          padding: '10px 18px', borderRadius: 8, border: 0,
          background: dirty ? 'var(--ink)' : 'var(--inset)',
          color: dirty ? 'var(--paper)' : 'var(--ink-3)',
          fontSize: 13, fontWeight: 500, cursor: dirty ? 'pointer' : 'default',
        }}>Publish</button>
      </div>
    </div>
  );
}

function MA_RuleGroup({ title, children }) {
  return (
    <section style={{ marginBottom: 18 }}>
      <div className="eyebrow" style={{ marginBottom: 8, paddingLeft: 2 }}>{title}</div>
      <div style={{
        background: 'var(--card)', border: '1px solid var(--line)',
        borderRadius: 12, overflow: 'hidden',
      }}>
        {React.Children.map(children, (child, i) => (
          <div style={{ borderTop: i ? '1px solid var(--line)' : 0 }}>{child}</div>
        ))}
      </div>
    </section>
  );
}

function MA_RuleStepper({ label, unit, value, min, max, step = 1, onChange, prefix = '' }) {
  const fmt = (v) => prefix ? prefix + (step < 1 ? v.toFixed(2) : v) : v;
  return (
    <div style={{
      padding: '12px 14px',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>{label}</div>
        <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{unit}</div>
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 4,
        background: 'var(--inset)', borderRadius: 8, padding: 3,
      }}>
        <button onClick={() => onChange(Math.max(min, value - step))} disabled={value <= min} style={maStepBtn}>−</button>
        <span className="num" style={{
          minWidth: 56, textAlign: 'center', fontSize: 15, fontWeight: 500, color: 'var(--ink)',
        }}>{fmt(value)}</span>
        <button onClick={() => onChange(Math.min(max, value + step))} disabled={value >= max} style={maStepBtn}>+</button>
      </div>
    </div>
  );
}

const maStepBtn = {
  width: 30, height: 30, borderRadius: 6, border: 0,
  background: 'var(--card)', color: 'var(--ink-2)',
  fontSize: 16, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

function MA_ToggleRow({ label, value, onChange }) {
  return (
    <div style={{
      padding: '12px 14px',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{ flex: 1, fontSize: 13.5, color: 'var(--ink)', lineHeight: 1.3 }}>{label}</div>
      <button onClick={() => onChange(!value)} style={{
        width: 44, height: 24, borderRadius: 999, border: 0,
        background: value ? 'var(--ink)' : 'var(--line-strong)',
        position: 'relative', cursor: 'pointer',
        flexShrink: 0,
      }}>
        <span style={{
          position: 'absolute', top: 2, left: value ? 22 : 2,
          width: 20, height: 20, borderRadius: '50%',
          background: 'var(--paper)',
          transition: 'left 200ms var(--ease-out)',
          boxShadow: '0 1px 3px rgba(0,0,0,.15)',
        }}/>
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// AUDIT — mobile feed
// ─────────────────────────────────────────────────────────────
function MA_Audit() {
  const [filter, setFilter] = React.useState('All');

  const filters = ['All', 'Rules', 'Users', 'Borrow', 'Holds'];
  const matchesFilter = (ev) => {
    if (filter === 'All') return true;
    if (filter === 'Rules') return ev.action === 'RULE_UPDATED';
    if (filter === 'Users') return ev.action.startsWith('USER_');
    if (filter === 'Borrow') return ev.action === 'BOOK_BORROWED' || ev.action === 'BOOK_RETURNED' || ev.action === 'BOOK_CREATED';
    if (filter === 'Holds') return ev.action.startsWith('RESERVATION_');
    return true;
  };
  const filtered = ADMIN_AUDIT.filter(matchesFilter);

  // Group by date
  const grouped = filtered.reduce((acc, ev) => {
    const date = ev.ts.slice(0, 10);
    (acc[date] = acc[date] || []).push(ev);
    return acc;
  }, {});

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <header style={{ padding: '8px 20px 12px' }}>
        <h1 className="display-i" style={{ fontSize: 28, margin: '8px 0 12px', color: 'var(--ink)' }}>
          Audit log
        </h1>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
          {filters.map(f => {
            const active = filter === f;
            return (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '5px 12px', borderRadius: 999,
                border: '1px solid ' + (active ? 'var(--ink)' : 'var(--line)'),
                background: active ? 'var(--ink)' : 'transparent',
                color: active ? 'var(--paper)' : 'var(--ink-2)',
                fontSize: 12, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
              }}>{f}</button>
            );
          })}
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 20px 20px' }}>
        {Object.entries(grouped).map(([date, events]) => (
          <div key={date} style={{ marginBottom: 18 }}>
            <div className="display-i" style={{
              fontSize: 14, color: 'var(--ink-2)', margin: '6px 0 8px',
            }}>
              {date === '2026-05-15' ? 'Today' : date === '2026-05-14' ? 'Yesterday' : date.slice(5)}
            </div>
            <div style={{
              background: 'var(--card)', border: '1px solid var(--line)',
              borderRadius: 12, overflow: 'hidden',
            }}>
              {events.map((ev, i) => (
                <MA_AuditRow key={ev.id} ev={ev} last={i === events.length - 1}/>
              ))}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--ink-3)', fontSize: 13 }}>
            No events match this filter.
          </div>
        )}
      </div>
    </div>
  );
}

function MA_AuditRow({ ev, last }) {
  const meta = AUDIT_ACTION_LABEL[ev.action] || { label: ev.action, icon: 'bell', color: 'ink' };
  const Icon = Ico[meta.icon] || Ico.bell;
  const color = meta.color === 'amber' ? 'var(--amber)'
              : meta.color === 'moss'  ? 'var(--moss)'
              : meta.color === 'plum'  ? 'var(--plum)'
              : meta.color === 'stamp' ? 'var(--stamp)'
              : 'var(--ink-2)';
  const tintBg = meta.color === 'amber' ? 'var(--amber-tint)'
              : meta.color === 'moss'  ? 'var(--moss-tint)'
              : meta.color === 'plum'  ? 'var(--plum-tint)'
              : meta.color === 'stamp' ? 'var(--stamp-tint)'
              : 'var(--inset)';
  const actor = ADMIN_USER_BY_ID(ev.actor);
  const parts = ev.desc.split(/\*([^*]+)\*/g);
  return (
    <div style={{
      padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'flex-start',
      borderBottom: last ? 0 : '1px solid var(--line)',
    }}>
      <span style={{
        width: 32, height: 32, borderRadius: 8,
        background: tintBg, color, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon/>
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.4 }}>
          <strong style={{ fontWeight: 500, color: 'var(--ink)' }}>{actor.name}</strong>
          {' '}
          {parts.map((p, i) => i % 2 === 1
            ? <em key={i} style={{ fontStyle: 'normal', color: 'var(--ink)', fontWeight: 500 }}>{p}</em>
            : <span key={i}>{p}</span>)}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
          <span style={{
            padding: '1px 6px', borderRadius: 3,
            background: tintBg, color,
            fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.06em', fontWeight: 500,
          }}>{meta.label.toUpperCase()}</span>
          <span className="mono" style={{ fontSize: 10, color: 'var(--ink-3)' }}>{ev.ts.slice(11)}</span>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MobileAdmin });
