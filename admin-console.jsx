// Admin Console — desktop interactive prototype
// Sections: Overview, Users & Roles, Library Rules, Audit logs.
// Reuses Athenæum visual language: dark feature sidebar (matches librarian),
// paper-cream main, Instrument Serif display titles, Geist body.

// ─────────────────────────────────────────────────────────────
// Admin-scoped sample data (kept local to avoid bloating data.jsx)
// ─────────────────────────────────────────────────────────────
const ADMIN_USERS = [
  // staff
  { id: 'u01', name: 'Hana Kowalski',    email: 'hana.k@athen.lib',     role: 'Librarian', status: 'Active',    joined: '2018-02-04', lastActive: 'just now',     borrows: 0, fines: 0,   avatar: '#1A1714', initials: 'HK', isYou: false, badge: 'Senior librarian' },
  { id: 'u02', name: 'Akira Tanaka',     email: 'akira.t@athen.lib',    role: 'Admin',     status: 'Active',    joined: '2016-11-09', lastActive: '2 min ago',   borrows: 0, fines: 0,   avatar: '#2D4A3E', initials: 'AT', isYou: true,  badge: 'Director' },
  { id: 'u03', name: 'Saoirse Walsh',    email: 'saoirse.w@athen.lib',  role: 'Librarian', status: 'Active',    joined: '2020-06-15', lastActive: '18 min ago',  borrows: 0, fines: 0,   avatar: '#5C2018', initials: 'SW', isYou: false, badge: 'Circulation desk' },
  { id: 'u04', name: 'Diego Romero',     email: 'diego.r@athen.lib',    role: 'Librarian', status: 'Inactive',  joined: '2021-09-30', lastActive: '12 days ago', borrows: 0, fines: 0,   avatar: '#8A5A2B', initials: 'DR', isYou: false, badge: 'On leave' },
  // members
  { id: 'u05', name: 'Eleanor Vance',    email: 'eleanor.v@athen.lib',  role: 'Member',    status: 'Active',    joined: '2021-03-14', lastActive: '4 min ago',   borrows: 2, fines: 4.00, avatar: '#5C2018', initials: 'EV', isYou: false, badge: 'AC-04821' },
  { id: 'u06', name: 'Marcus Chen',      email: 'marcus.c@athen.lib',   role: 'Member',    status: 'Active',    joined: '2019-08-02', lastActive: 'Yesterday',   borrows: 3, fines: 6.00, avatar: '#1F2A24', initials: 'MC', isYou: false, badge: 'AC-09112' },
  { id: 'u07', name: 'Priya Sharma',     email: 'priya.s@athen.lib',    role: 'Member',    status: 'Active',    joined: '2022-01-22', lastActive: '2 hrs ago',   borrows: 1, fines: 0,    avatar: '#4A2A57', initials: 'PS', isYou: false, badge: 'AC-11034' },
  { id: 'u08', name: 'Liam O\'Connor',   email: 'liam.o@athen.lib',     role: 'Member',    status: 'Suspended', joined: '2020-11-08', lastActive: '5 days ago',  borrows: 0, fines: 28.50, avatar: '#0E1F1F', initials: 'LO', isYou: false, badge: 'AC-08442 · max fine' },
  { id: 'u09', name: 'Aisha Bello',      email: 'aisha.b@athen.lib',    role: 'Member',    status: 'Active',    joined: '2023-04-04', lastActive: 'Today',       borrows: 4, fines: 0,    avatar: '#3F2A1E', initials: 'AB', isYou: false, badge: 'AC-12109' },
  { id: 'u10', name: 'Noah Lindqvist',   email: 'noah.l@athen.lib',     role: 'Member',    status: 'Inactive',  joined: '2018-07-19', lastActive: '94 days ago', borrows: 0, fines: 0,    avatar: '#2C3742', initials: 'NL', isYou: false, badge: 'AC-03287' },
  { id: 'u11', name: 'Sofia Martín',     email: 'sofia.m@athen.lib',    role: 'Member',    status: 'Active',    joined: '2024-01-11', lastActive: '6 hrs ago',   borrows: 2, fines: 1.50, avatar: '#6B2A2A', initials: 'SM', isYou: false, badge: 'AC-13822' },
];

const DEFAULT_RULES = {
  borrowDays: 14,
  maxBorrowBooks: 5,
  gracePeriod: 1,
  finePerDay: 1.00,
  maxFineAmount: 30.00,
  allowBorrowWithUnpaidFine: false,
  // Reservation queue rules (queue-based holds for unavailable copies)
  reservationExpireHours: 24,
  maxActiveReservations: 3,
  preventDuplicateReservation: true,
  blockReservationOnFine: true,
  // "Borrow Now" pending-pickup rules (self-service direct requests)
  borrowRequestExpireHours: 24,
  maxPendingBorrowRequests: 2,
  // Renew rules — member-initiated extension of an active borrow
  maxRenewals: 2,            // how many times one borrow can be renewed
  renewExtendDays: 7,        // days added to due date per renew
  // allowRenewWhenOverdue + blockRenewWhenReserved are FIXED policies.
};

const ADMIN_AUDIT = [
  { id: 'a0',  ts: '2026-05-15 14:31', actor: 'u03', action: 'BORROW_REJECTED', entity: 'pb05', desc: 'rejected pickup of *Klara and the Sun* for Priya Sharma · book missing from shelf', tone: 'stamp'  },
  { id: 'a1',  ts: '2026-05-15 14:23', actor: 'u01', action: 'BOOK_BORROWED',   entity: 'b01', desc: 'checked out *Designing Data-Intensive Applications* to Marcus Chen', tone: 'amber'  },
  { id: 'a2',  ts: '2026-05-15 14:19', actor: 'u03', action: 'BOOK_RETURNED',   entity: 'b08', desc: 'received *Sapiens* from Saoirse Walsh',                                tone: 'moss'   },
  { id: 'a3',  ts: '2026-05-15 14:11', actor: 'u01', action: 'RESERVATION_READY', entity: 'b06', desc: '*Educated* moved to ready-for-pickup for Eleanor Vance',           tone: 'plum'   },
  { id: 'a4',  ts: '2026-05-15 13:48', actor: 'u02', action: 'RULE_UPDATED',    entity: 'rules', desc: 'fine per overdue day raised from $0.75 to $1.00',                  tone: 'stamp'  },
  { id: 'a5',  ts: '2026-05-15 13:02', actor: 'u01', action: 'FINE_WAIVED',     entity: 'f04', desc: 'waived $3.00 fine for Priya Sharma · "lost receipt"',                 tone: 'moss'   },
  { id: 'a6',  ts: '2026-05-15 11:30', actor: 'u02', action: 'USER_SUSPENDED',  entity: 'u08', desc: 'suspended Liam O\'Connor · reached max fine $30.00',                  tone: 'stamp'  },
  { id: 'a7',  ts: '2026-05-15 09:15', actor: 'u02', action: 'USER_ROLE_UPDATED', entity: 'u03', desc: 'promoted Saoirse Walsh from Member → Librarian',                    tone: 'plum'   },
  { id: 'a8',  ts: '2026-05-14 18:02', actor: 'u01', action: 'BOOK_CREATED',    entity: 'b14', desc: 'added new title *Klara and the Sun* · 2 copies',                       tone: 'ink'    },
  { id: 'a9',  ts: '2026-05-14 16:24', actor: 'sys', action: 'RESERVATION_EXPIRED', entity: 'rs09', desc: 'expired hold on *Project Hail Mary* (Marcus Chen) · 24h elapsed', tone: 'amber' },
  { id: 'a10', ts: '2026-05-14 09:00', actor: 'sys', action: 'OVERDUE_SCAN',    entity: 'job', desc: 'nightly scan flagged 4 items overdue · total fines accrued $14.00',    tone: 'ink'    },
  { id: 'a11', ts: '2026-05-13 17:41', actor: 'u02', action: 'RULE_UPDATED',    entity: 'rules', desc: 'reservation pickup expiry set to 24 hours',                          tone: 'stamp'  },
  { id: 'a12', ts: '2026-05-13 14:18', actor: 'u02', action: 'USER_REACTIVATED', entity: 'u10', desc: 'reactivated Noah Lindqvist · payment received',                      tone: 'moss'   },
];

const AUDIT_ACTION_LABEL = {
  BOOK_BORROWED:        { label: 'Borrow',         icon: 'book',     color: 'amber' },
  BOOK_RETURNED:        { label: 'Return',         icon: 'check',    color: 'moss'  },
  BORROW_REJECTED:      { label: 'Pickup rejected', icon: 'warn',    color: 'stamp' },
  RESERVATION_READY:    { label: 'Hold ready',     icon: 'bookmark', color: 'plum'  },
  RENEW_APPROVED:       { label: 'Renew approved', icon: 'clock',    color: 'moss'  },
  RENEW_REJECTED:       { label: 'Renew rejected', icon: 'warn',     color: 'stamp' },
  RESERVATION_EXPIRED:  { label: 'Hold expired',   icon: 'clock',    color: 'amber' },
  RULE_UPDATED:         { label: 'Rule change',    icon: 'settings', color: 'stamp' },
  USER_ROLE_UPDATED:    { label: 'Role change',    icon: 'queue',    color: 'plum'  },
  USER_SUSPENDED:       { label: 'Suspension',     icon: 'warn',     color: 'stamp' },
  USER_REACTIVATED:     { label: 'Reactivation',   icon: 'check',    color: 'moss'  },
  FINE_WAIVED:          { label: 'Fine waived',    icon: 'coins',    color: 'moss'  },
  BOOK_CREATED:         { label: 'New title',      icon: 'plus',     color: 'ink'   },
  OVERDUE_SCAN:         { label: 'Scheduled job',  icon: 'chart',    color: 'ink'   },
};

const ADMIN_USER_BY_ID = (id) => {
  if (id === 'sys') return { name: 'Scheduler', initials: 'SY', avatar: '#3D3A33', role: 'System', isSystem: true };
  return ADMIN_USERS.find(u => u.id === id) || { name: 'Unknown', initials: '?', avatar: '#666' };
};

// ─────────────────────────────────────────────────────────────
// Shell
// ─────────────────────────────────────────────────────────────
function AdminConsole({ width = 1440, height = 980 }) {
  const [view, setView] = React.useState('overview');
  const [aiOpen, setAiOpen] = React.useState(false);
  const [navCollapsed, setNavCollapsed] = React.useState(false);
  const [rules, setRules] = React.useState(DEFAULT_RULES);
  const [users, setUsers] = React.useState(ADMIN_USERS);

  return (
    <div className="athenaeum paper-texture" style={{
      width, height, overflow: 'hidden', display: 'flex',
      background: 'var(--paper)', position: 'relative',
    }}>
      <AdminSideNav view={view} setView={setView} collapsed={navCollapsed} setCollapsed={setNavCollapsed}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AdminTopBar view={view} aiOpen={aiOpen} setAiOpen={setAiOpen}/>
        <main className="athenaeum-scroll" style={{
          flex: 1, overflowY: 'auto', overflowX: 'hidden',
        }}>
          <AnimatedView viewKey={view}>
            {view === 'overview' && <AdminOverview users={users} rules={rules}/>}
            {view === 'users'    && <AdminUsers users={users} setUsers={setUsers}/>}
            {view === 'rules'    && <AdminRules rules={rules} setRules={setRules}/>}
            {view === 'audit'    && <AdminAudit/>}
          </AnimatedView>
        </main>
      </div>
      <AIPanel open={aiOpen} setOpen={setAiOpen} context="librarian"/>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Side nav — dark feature-bg matching librarian, but tinted plum
// to distinguish admin operator role at a glance
// ─────────────────────────────────────────────────────────────
function AdminSideNav({ view, setView, collapsed, setCollapsed }) {
  const items = [
    { id: 'overview', label: 'Overview',     icon: Ico.chart },
    { id: 'users',    label: 'Users & roles', icon: Ico.queue, badge: ADMIN_USERS.length },
    { id: 'rules',    label: 'Library rules', icon: Ico.settings },
    { id: 'audit',    label: 'Audit log',    icon: Ico.clock,  badge: ADMIN_AUDIT.length },
  ];
  return (
    <nav className="sidenav" style={{
      width: collapsed ? 68 : 240,
      background: 'var(--feature-bg)', color: 'var(--feature-fg)',
      position: 'relative',
    }}>
      {/* Plum tag strip — visual marker that this is the Admin surface */}
      <span style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 2,
        background: 'linear-gradient(180deg, var(--plum) 0%, transparent 100%)',
        opacity: 0.6,
      }}/>

      <div className="sidenav__brand" style={{
        padding: collapsed ? '24px 0 18px' : '24px 20px 20px',
        display: 'flex', alignItems: 'center', gap: 8,
        justifyContent: collapsed ? 'center' : 'space-between',
      }}>
        {!collapsed && (
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <div className="wordmark" style={{ fontSize: 24, color: 'var(--feature-fg)', whiteSpace: 'nowrap' }}>
              Athenæum
            </div>
            <div className="mono" style={{
              fontSize: 10.5, marginTop: 2, whiteSpace: 'nowrap',
              color: '#A78BFA', letterSpacing: '0.08em',
            }}>
              SYSTEM · ADMIN
            </div>
          </div>
        )}
        <SidebarToggle dark collapsed={collapsed} onClick={() => setCollapsed(c => !c)}/>
      </div>

      <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map(it => (
          <NavItem
            key={it.id}
            icon={it.icon} label={it.label}
            badge={it.badge}
            active={view === it.id}
            collapsed={collapsed} dark
            onClick={() => setView(it.id)}
          />
        ))}
      </div>

      {/* Health snapshot card — small dashboard-y note */}
      <Collapsible open={!collapsed}>
        <div style={{
          margin: 12, marginTop: 18, padding: 14,
          background: 'rgba(167, 139, 250, 0.06)',
          border: '1px solid rgba(167, 139, 250, 0.18)',
          borderRadius: 10,
        }}>
          <div className="mono" style={{ fontSize: 10, color: '#A78BFA', letterSpacing: '0.1em' }}>
            SYSTEM HEALTH
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span className="display" style={{ fontSize: 26, color: '#FAFAFA' }}>99.97</span>
            <span style={{ fontSize: 12, color: '#847E73' }}>%</span>
          </div>
          <div style={{ fontSize: 11, color: '#847E73', marginTop: 4 }}>
            uptime · 30d
          </div>
        </div>
      </Collapsible>

      {/* Operator footer */}
      <div className="sidenav__footer" style={{
        marginTop: 'auto', padding: collapsed ? '16px 10px 20px' : '16px 16px 20px',
        borderTop: '1px solid rgba(255,255,255,.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: '#2D4A3E', color: '#FFF',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 500, flexShrink: 0,
          }}>AT</div>
          {!collapsed && (
            <>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', color: '#FAFAFA' }}>
                  Akira Tanaka
                </div>
                <div className="mono" style={{ fontSize: 10.5, color: '#847E73', whiteSpace: 'nowrap' }}>
                  Admin · Director
                </div>
              </div>
              <button style={{
                width: 28, height: 28, borderRadius: 6, border: 0, background: 'transparent',
                color: '#847E73', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Ico.settings/></button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────
// Top bar
// ─────────────────────────────────────────────────────────────
function AdminTopBar({ view, aiOpen, setAiOpen }) {
  const titles = {
    overview: 'System overview',
    users:    'Users & roles',
    rules:    'Library rules',
    audit:    'Audit log',
  };
  const subs = {
    overview: 'Friday, May 15 · all branches',
    users:    `${ADMIN_USERS.length} accounts · 3 roles`,
    rules:    'Borrowing, fines, and reservation policy',
    audit:    'Last 30 days · all actions',
  };
  return (
    <header style={{
      height: 64, display: 'flex', alignItems: 'center',
      padding: '0 32px', gap: 24,
      borderBottom: '1px solid var(--line)', background: 'var(--surface)',
    }}>
      <div>
        <h1 className="display-i" style={{ fontSize: 24, margin: 0, color: 'var(--ink)' }}>
          {titles[view]}
        </h1>
        <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2, letterSpacing: '0.04em' }}>
          {subs[view]}
        </div>
      </div>
      <div style={{ flex: 1 }}/>
      <AIPanelTrigger open={aiOpen} onClick={() => setAiOpen(o => !o)}/>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 12px', borderRadius: 999, background: 'var(--plum-tint)',
        color: 'var(--plum)', fontSize: 12, fontWeight: 500,
      }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--plum)' }}/>
        Admin mode
      </div>
      <button style={{
        width: 40, height: 40, borderRadius: 8, border: '1px solid var(--line)',
        background: 'var(--card)', cursor: 'pointer', position: 'relative',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)',
      }}>
        <Ico.bell/>
        <span style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', background: 'var(--plum)' }}/>
      </button>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────
// OVERVIEW
// ─────────────────────────────────────────────────────────────
function AdminOverview({ users, rules }) {
  const memberCount = users.filter(u => u.role === 'Member').length;
  const staffCount  = users.filter(u => u.role === 'Librarian').length;
  const adminCount  = users.filter(u => u.role === 'Admin').length;
  const suspended   = users.filter(u => u.status === 'Suspended').length;
  const totalFines  = users.reduce((s, u) => s + (u.fines || 0), 0);
  const activeBorrows = users.reduce((s, u) => s + (u.borrows || 0), 0);

  return (
    <div style={{ padding: '28px 32px 60px' }}>
      {/* Headline strip */}
      <div style={{
        background: 'var(--feature-bg)', color: 'var(--feature-fg)',
        borderRadius: 14, padding: '28px 32px',
        display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 24,
        marginBottom: 24,
      }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: '#A78BFA', letterSpacing: '0.08em' }}>
            ADMIN BRIEFING · MAY 15
          </div>
          <h2 className="display-i" style={{
            fontSize: 32, margin: '8px 0 0', lineHeight: 1.15, color: '#FAFAFA', maxWidth: 680,
          }}>
            <span style={{ fontStyle: 'italic', color: '#A78BFA' }}>{memberCount}</span> members,
            {' '}<span style={{ fontStyle: 'italic', color: '#A78BFA' }}>{staffCount}</span> librarians active.
            {' '}{suspended} account{suspended === 1 ? '' : 's'} suspended pending review.
          </h2>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <BriefStat label="Active borrows" value={activeBorrows}/>
          <BriefStat label="Outstanding $" value={'$' + totalFines.toFixed(0)}/>
        </div>
      </div>

      {/* KPI grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, marginBottom: 24,
      }}>
        <AdminKpi label="Total users"      value={users.length} sub={`${memberCount}M · ${staffCount}L · ${adminCount}A`} tone="ink"/>
        <AdminKpi label="Active borrows"   value={activeBorrows} sub="across all branches" tone="amber" spark={BORROW_TREND}/>
        <AdminKpi label="Reservations"     value={9}             sub="2 ready · 7 waiting"   tone="plum"/>
        <AdminKpi label="Overdue"          value={OVERDUE.length} sub={`$${OVERDUE.reduce((s,o)=>s+o.fine,0)} accruing`} tone="stamp"/>
        <AdminKpi label="Suspended"        value={suspended}     sub="pending review"        tone="stamp"/>
        <AdminKpi label="Audit events"     value={ADMIN_AUDIT.length} sub="last 30 days · 4 today" tone="ink"/>
      </div>

      {/* Two-column body */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 18 }}>
        {/* Borrow trend + role distribution */}
        <div style={{
          background: 'var(--card)', border: '1px solid var(--line)',
          borderRadius: 12, padding: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div className="eyebrow">Circulation · 12 weeks</div>
              <h3 className="display" style={{ fontSize: 22, margin: '4px 0 0' }}>System activity</h3>
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: 12 }}>
              <Legend2 color="var(--stamp)" label="Borrows"/>
              <Legend2 color="var(--moss)"  label="Returns"/>
            </div>
          </div>
          <SystemActivityChart borrow={BORROW_TREND} ret={RETURN_TREND}/>
          <div style={{
            marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12,
            borderTop: '1px solid var(--line)', paddingTop: 16,
          }}>
            <MiniRow label="Avg borrow / day"  value="68"/>
            <MiniRow label="Peak day"          value="Wed"/>
            <MiniRow label="Avg holding time"  value="11.4d"/>
            <MiniRow label="Renewal rate"      value="22%"/>
          </div>
        </div>

        {/* Role distribution + rule summary card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{
            background: 'var(--card)', border: '1px solid var(--line)',
            borderRadius: 12, padding: 20,
          }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>Role distribution</div>
            <RoleDonut data={[
              { label: 'Members',    count: memberCount, color: 'var(--stamp)' },
              { label: 'Librarians', count: staffCount,  color: 'var(--amber)' },
              { label: 'Admins',     count: adminCount,  color: 'var(--plum)'  },
            ]}/>
          </div>

          <div style={{
            background: 'var(--ink)', color: 'var(--paper)',
            borderRadius: 12, padding: 20,
          }}>
            <div className="mono" style={{ fontSize: 10.5, letterSpacing: '0.08em', color: '#B8B0A0' }}>
              CURRENT POLICY · v1.4
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
              <PolicyLine k="Borrow duration"      v={`${rules.borrowDays} days`}/>
              <PolicyLine k="Max books / member"   v={rules.maxBorrowBooks}/>
              <PolicyLine k="Fine per overdue day" v={`$${rules.finePerDay.toFixed(2)}`}/>
              <PolicyLine k="Pickup window"        v={`${rules.borrowRequestExpireHours}h`}/>
              <PolicyLine k="Max pending requests" v={rules.maxPendingBorrowRequests}/>
              <PolicyLine k="Renewals × days"      v={`${rules.maxRenewals} × ${rules.renewExtendDays}d`}/>
              <PolicyLine k="Reservation expiry"   v={`${rules.reservationExpireHours}h`}/>
              <PolicyLine k="Max reservations"     v={rules.maxActiveReservations}/>
            </div>
          </div>
        </div>

        {/* Recent admin actions — full width below */}
        <div style={{
          gridColumn: '1 / -1',
          background: 'var(--card)', border: '1px solid var(--line)',
          borderRadius: 12, padding: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div className="eyebrow">Recent activity</div>
              <h3 className="display" style={{ fontSize: 22, margin: '4px 0 0' }}>Audit feed</h3>
            </div>
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
              Streaming · 4 today
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {ADMIN_AUDIT.slice(0, 5).map(ev => (
              <AuditRow key={ev.id} ev={ev} compact/>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BriefStat({ label, value }) {
  return (
    <div style={{ textAlign: 'right' }}>
      <div className="mono" style={{ fontSize: 10.5, color: '#847E73', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </div>
      <div className="display" style={{ fontSize: 36, color: '#FAFAFA', marginTop: 4, lineHeight: 1 }}>
        {value}
      </div>
    </div>
  );
}

function AdminKpi({ label, value, sub, tone = 'ink', spark }) {
  const toneFg = tone === 'stamp' ? 'var(--stamp)'
              : tone === 'amber' ? 'var(--amber)'
              : tone === 'plum'  ? 'var(--plum)'
              : tone === 'moss'  ? 'var(--moss)'
              : 'var(--ink-3)';
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--line)',
      borderRadius: 10, padding: 16,
      borderTop: `3px solid ${toneFg}`,
    }}>
      <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 6 }}>
        <span className="display" style={{ fontSize: 28, color: 'var(--ink)', lineHeight: 1 }}>{value}</span>
      </div>
      <div style={{
        marginTop: 6, fontSize: 11.5, color: 'var(--ink-3)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
      }}>
        <span>{sub}</span>
        {spark && <Spark data={spark} w={48} h={16} color={toneFg}/>}
      </div>
    </div>
  );
}

function Legend2({ color, label }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ink-2)' }}>
      <span style={{ width: 10, height: 2, background: color, borderRadius: 1 }}/>
      {label}
    </span>
  );
}

function SystemActivityChart({ borrow, ret }) {
  const w = 720, h = 200, pad = 8;
  const max = Math.max(...borrow, ...ret);
  const min = Math.min(...borrow, ...ret);
  const dx = (w - pad * 2) / (borrow.length - 1);
  const toY = (v) => h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2 - 20) - 10;
  const pathFor = (arr) => arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${(pad + i*dx).toFixed(1)} ${toY(v).toFixed(1)}`).join(' ');
  const areaFor = (arr) => {
    const pts = arr.map((v, i) => [pad + i*dx, toY(v)]);
    return pathFor(arr) + ` L${pts[pts.length-1][0]} ${h - pad} L${pts[0][0]} ${h - pad}Z`;
  };
  return (
    <div style={{ position: 'relative' }}>
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="adminBorrowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--stamp)" stopOpacity="0.16"/>
            <stop offset="100%" stopColor="var(--stamp)" stopOpacity="0"/>
          </linearGradient>
        </defs>
        {/* grid lines */}
        {[0.25, 0.5, 0.75].map((p,i) => (
          <line key={i} x1={pad} x2={w-pad} y1={pad + (h-pad*2)*p} y2={pad + (h-pad*2)*p}
                stroke="var(--line)" strokeDasharray="2 4"/>
        ))}
        <path d={areaFor(borrow)} fill="url(#adminBorrowGrad)"/>
        <path d={pathFor(ret)} fill="none" stroke="var(--moss)" strokeWidth="1.5" strokeDasharray="3 3"/>
        <path d={pathFor(borrow)} fill="none" stroke="var(--stamp)" strokeWidth="2"/>
        {borrow.map((v,i) => (
          <circle key={i} cx={pad + i*dx} cy={toY(v)} r={i === borrow.length - 1 ? 4 : 2}
                  fill="var(--stamp)"/>
        ))}
      </svg>
      <div style={{
        display: 'flex', justifyContent: 'space-between', marginTop: 6,
        fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--ink-3)',
      }}>
        <span>W09</span><span>W12</span><span>W15</span><span>W18</span><span>W21</span><span>W24</span>
      </div>
    </div>
  );
}

function MiniRow({ label, value }) {
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: 18, fontWeight: 500, color: 'var(--ink)', marginTop: 4 }}>{value}</div>
    </div>
  );
}

function RoleDonut({ data }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  const r = 56, c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--inset)" strokeWidth="14"/>
        {data.map((d, i) => {
          const frac = d.count / total;
          const len = c * frac;
          const dash = `${len} ${c - len}`;
          const dashOffset = -offset;
          offset += len;
          return (
            <circle
              key={i} cx="70" cy="70" r={r} fill="none"
              stroke={d.color} strokeWidth="14"
              strokeDasharray={dash} strokeDashoffset={dashOffset}
              transform="rotate(-90 70 70)" strokeLinecap="butt"
            />
          );
        })}
        <text x="70" y="68" textAnchor="middle" fontFamily="var(--display)"
              fontSize="28" fill="var(--ink)" fontStyle="italic">{total}</text>
        <text x="70" y="88" textAnchor="middle" fontFamily="var(--mono)"
              fontSize="9" fill="var(--ink-3)" letterSpacing="0.08em">USERS</text>
      </svg>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {data.map((d) => (
          <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }}/>
            <span style={{ flex: 1, fontSize: 13, color: 'var(--ink-2)' }}>{d.label}</span>
            <span className="mono" style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>
              {d.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PolicyLine({ k, v }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      paddingBottom: 6, borderBottom: '1px solid rgba(255,255,255,0.08)',
    }}>
      <span style={{ fontSize: 13, color: '#B8B0A0' }}>{k}</span>
      <span className="mono" style={{ fontSize: 13, color: 'var(--paper)', fontWeight: 500 }}>{v}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// USERS & ROLES — split-pane: list ↔ detail
// ─────────────────────────────────────────────────────────────
function AdminUsers({ users, setUsers }) {
  const [selectedId, setSelectedId] = React.useState(users[4]?.id || users[0]?.id);
  const [search, setSearch] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('All');
  const [statusFilter, setStatusFilter] = React.useState('All');
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [toast, setToast] = React.useState(null);
  const [savedField, setSavedField] = React.useState(null); // { userId, field, value, oldValue }
  const savedTimer = React.useRef(null);

  const filtered = users.filter(u => {
    if (roleFilter !== 'All' && u.role !== roleFilter) return false;
    if (statusFilter !== 'All' && u.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    }
    return true;
  });

  const selected = filtered.find(u => u.id === selectedId) || filtered[0];

  const flashToast = (toast) => {
    setToast(toast);
    setTimeout(() => setToast(t => t === toast ? null : t), 2800);
  };

  const deleteUser = (id) => {
    const before = users.find(u => u.id === id);
    if (!before) return;
    setUsers(arr => arr.filter(u => u.id !== id));
    if (selectedId === id) {
      const next = users.find(u => u.id !== id);
      setSelectedId(next?.id || null);
    }
    flashToast({
      tone: 'warn',
      title: 'Account deleted',
      sub: `${before.name} · ${before.card || before.email}`,
      undo: () => {
        setUsers(arr => arr.find(x => x.id === id) ? arr : [before, ...arr]);
        setSelectedId(id);
        setToast(null);
      },
    });
  };
  const updateUser = (id, patch) => {
    const before = users.find(u => u.id === id);
    setUsers(arr => arr.map(u => u.id === id ? { ...u, ...patch } : u));
    // Determine which field changed for the inline + toast feedback
    const [field, value] = Object.entries(patch)[0] || [];
    const oldValue = before?.[field];
    if (oldValue === value) return; // no-op
    const fieldLabel = field === 'role' ? 'Role' : field === 'status' ? 'Status' : field;
    flashToast({
      tone: 'ok',
      title: `${fieldLabel} updated`,
      sub: `${before?.name} · ${oldValue} → ${value}`,
      undo: () => {
        setUsers(arr => arr.map(u => u.id === id ? { ...u, [field]: oldValue } : u));
        setToast(null);
        setSavedField(null);
      },
    });
    setSavedField({ userId: id, field, value });
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSavedField(null), 3500);
  };

  return (
    <div style={{ padding: '24px 32px 60px' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, flexWrap: 'wrap',
      }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
            <Ico.search/>
          </span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email"
            style={{
              width: '100%', height: 36, padding: '0 14px 0 40px', borderRadius: 8,
              border: '1px solid var(--line)', background: 'var(--card)',
              color: 'var(--ink)', fontSize: 13.5, outline: 'none',
            }}
          />
        </div>
        <SegFilter label="Role" value={roleFilter} setValue={setRoleFilter}
          options={['All', 'Member', 'Librarian', 'Admin']}/>
        <SegFilter label="Status" value={statusFilter} setValue={setStatusFilter}
          options={['All', 'Active', 'Inactive', 'Suspended']}/>
        <div style={{ flex: 1 }}/>
        <button onClick={() => setInviteOpen(true)} style={{
          height: 36, padding: '0 14px', borderRadius: 8, border: 0,
          background: 'var(--ink)', color: 'var(--paper)',
          fontSize: 13, fontWeight: 500, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <Ico.plus/> Invite user
        </button>
      </div>

      {/* Split layout: list ←→ detail */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'minmax(440px, 1.2fr) 1fr', gap: 18,
        minHeight: 600,
      }}>
        {/* LEFT — user table */}
        <div style={{
          background: 'var(--card)', border: '1px solid var(--line)',
          borderRadius: 12, overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 110px 110px',
            padding: '12px 16px', borderBottom: '1px solid var(--line)',
            background: 'var(--inset)',
          }}>
            <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>USER</div>
            <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>ROLE</div>
            <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>STATUS</div>
          </div>
          <div style={{ overflowY: 'auto', maxHeight: 600 }}>
            {filtered.map(u => (
              <UserRow key={u.id} u={u} selected={u.id === selected?.id} onClick={() => setSelectedId(u.id)}/>
            ))}
            {filtered.length === 0 && (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--ink-3)', fontSize: 13 }}>
                No users match these filters.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — detail panel */}
        {selected && <UserDetailPanel u={selected}
          onUpdate={updateUser}
          onDelete={deleteUser}
          savedField={savedField && savedField.userId === selected.id ? savedField : null}/>}
      </div>

      {/* Save toast — confirms updates with optional undo */}
      {toast && (
        <div role="status" style={{
          position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)',
          zIndex: 80,
          background: 'var(--ink)', color: 'var(--paper)',
          borderRadius: 12, padding: '10px 14px 10px 12px',
          display: 'flex', alignItems: 'center', gap: 12,
          boxShadow: '0 18px 36px -12px rgba(0,0,0,.32)',
          animation: 'pillIn 220ms var(--ease-out) both',
        }}>
          <span style={{
            width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
            background: toast.tone === 'warn' ? 'var(--stamp)' : 'var(--moss)', color: '#FFF',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>{toast.tone === 'warn' ? <Ico.warn/> : <Ico.check/>}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{toast.title}</div>
            <div className="mono" style={{ fontSize: 11, color: '#B8B0A0', marginTop: 2 }}>
              {toast.sub}
            </div>
          </div>
          {toast.undo && (
            <button onClick={toast.undo} style={{
              padding: '6px 10px', borderRadius: 6, border: 0,
              background: 'rgba(255,255,255,0.10)', color: 'var(--paper)',
              fontSize: 12, fontWeight: 500, cursor: 'pointer',
              marginLeft: 4,
            }}>Undo</button>
          )}
        </div>
      )}

      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)}/>
    </div>
  );
}

function SegFilter({ label, value, setValue, options }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </span>
      <div style={{
        display: 'flex', background: 'var(--inset)', borderRadius: 8,
        padding: 2, border: '1px solid var(--line)',
      }}>
        {options.map(o => {
          const active = value === o;
          return (
            <button key={o} onClick={() => setValue(o)} style={{
              padding: '5px 10px', borderRadius: 6, border: 0,
              background: active ? 'var(--card)' : 'transparent',
              color: active ? 'var(--ink)' : 'var(--ink-3)',
              fontSize: 12, fontWeight: active ? 500 : 400,
              cursor: 'pointer',
              boxShadow: active ? '0 1px 2px rgba(0,0,0,.06)' : 'none',
            }}>{o}</button>
          );
        })}
      </div>
    </div>
  );
}

function UserRow({ u, selected, onClick }) {
  const statusTone = u.status === 'Active' ? { bg: 'var(--moss-tint)', fg: 'var(--moss)' }
                   : u.status === 'Inactive' ? { bg: 'var(--inset)', fg: 'var(--ink-3)' }
                   : { bg: 'var(--stamp-tint)', fg: 'var(--stamp)' };
  const roleTone = u.role === 'Admin' ? { bg: 'var(--plum-tint)', fg: 'var(--plum)' }
                 : u.role === 'Librarian' ? { bg: 'var(--amber-tint)', fg: 'var(--amber)' }
                 : { bg: 'var(--inset)', fg: 'var(--ink-2)' };
  return (
    <button onClick={onClick} style={{
      display: 'grid', gridTemplateColumns: '1fr 110px 110px',
      width: '100%', textAlign: 'left',
      padding: '14px 16px', gap: 12, alignItems: 'center',
      background: selected ? 'var(--inset)' : 'transparent',
      borderLeft: selected ? '3px solid var(--ink)' : '3px solid transparent',
      borderBottom: '1px solid var(--line)',
      border: '0', borderBottom: '1px solid var(--line)',
      cursor: 'pointer',
      position: 'relative',
      transition: 'background-color 160ms var(--ease-out)',
    }}
    onMouseEnter={e => { if (!selected) e.currentTarget.style.background = 'var(--inset)'; }}
    onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'transparent'; }}>
      {selected && (
        <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: 'var(--ink)' }}/>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <span style={{
          width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
          background: u.avatar, color: '#FFF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 500,
        }}>{u.initials}</span>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>{u.name}</span>
            {u.isYou && (
              <span className="mono" style={{ fontSize: 9.5, padding: '1px 5px', borderRadius: 3,
                background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em' }}>YOU</span>
            )}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {u.email}
          </div>
        </div>
      </div>
      <span style={{
        display: 'inline-flex', alignSelf: 'center',
        padding: '3px 8px', borderRadius: 999,
        background: roleTone.bg, color: roleTone.fg,
        fontSize: 11.5, fontWeight: 500, width: 'fit-content',
      }}>{u.role}</span>
      <span style={{
        display: 'inline-flex', alignSelf: 'center', alignItems: 'center', gap: 5,
        padding: '3px 8px', borderRadius: 999,
        background: statusTone.bg, color: statusTone.fg,
        fontSize: 11.5, fontWeight: 500, width: 'fit-content',
      }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: statusTone.fg }}/>
        {u.status}
      </span>
    </button>
  );
}

function UserDetailPanel({ u, onUpdate, onDelete, savedField }) {
  const isStaff = u.role !== 'Member';
  const roleSaved   = savedField && savedField.field === 'role';
  const statusSaved = savedField && savedField.field === 'status';

  // Local draft — changes are buffered until the user hits "Save changes"
  const [draft, setDraft] = React.useState({ role: u.role, status: u.status });
  React.useEffect(() => { setDraft({ role: u.role, status: u.status }); }, [u.id]);
  const dirty = draft.role !== u.role || draft.status !== u.status;
  const [deleteConfirm, setDeleteConfirm] = React.useState(false);
  const [auditOpen, setAuditOpen] = React.useState(false);

  const onSave = () => {
    const patch = {};
    if (draft.role   !== u.role)   patch.role   = draft.role;
    if (draft.status !== u.status) patch.status = draft.status;
    if (Object.keys(patch).length) onUpdate(u.id, patch);
  };
  const onDiscard = () => setDraft({ role: u.role, status: u.status });

  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--line)',
      borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column', gap: 20,
      alignSelf: 'start', position: 'relative',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', gap: 16 }}>
        <span style={{
          width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
          background: u.avatar, color: '#FFF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, fontWeight: 500,
        }}>{u.initials}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 className="display-i" style={{ fontSize: 26, margin: 0, color: 'var(--ink)' }}>{u.name}</h2>
            {u.isYou && (
              <span className="mono" style={{ fontSize: 10, padding: '2px 6px', borderRadius: 3,
                background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em' }}>YOU</span>
            )}
          </div>
          <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 2 }}>{u.email}</div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 4 }}>
            {u.badge}
          </div>
        </div>
      </div>

      {/* Role assignment */}
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
          <div className="eyebrow">Role</div>
          {roleSaved && <SavedTag/>}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['Member', 'Librarian', 'Admin'].map(r => {
            const active = draft.role === r;
            const pending = active && draft.role !== u.role;
            return (
              <button key={r}
                onClick={() => setDraft(d => ({ ...d, role: r }))}
                disabled={u.isYou && r !== 'Admin'}
                style={{
                  flex: 1, padding: '10px 12px', borderRadius: 8,
                  border: '1px solid ' + (active ? (pending ? 'var(--amber)' : 'var(--ink)') : 'var(--line)'),
                  background: active ? (pending ? 'var(--amber)' : 'var(--ink)') : 'transparent',
                  color: active ? (pending ? '#1A1714' : 'var(--paper)') : 'var(--ink-2)',
                  fontSize: 12.5, fontWeight: 500,
                  cursor: u.isYou && r !== 'Admin' ? 'not-allowed' : 'pointer',
                  opacity: u.isYou && r !== 'Admin' ? 0.5 : 1,
                  transition: 'background-color 180ms var(--ease-out)',
                }}>
                {r}
              </button>
            );
          })}
        </div>
        {u.isYou && (
          <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', marginTop: 6 }}>
            You cannot demote your own admin role.
          </div>
        )}
      </div>

      {/* Status */}
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
          <div className="eyebrow">Status</div>
          {statusSaved && <SavedTag/>}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['Active', 'Inactive', 'Suspended'].map(s => {
            const active = draft.status === s;
            const pending = active && draft.status !== u.status;
            const tone = s === 'Active' ? 'var(--moss)' : s === 'Suspended' ? 'var(--stamp)' : 'var(--ink-3)';
            return (
              <button key={s}
                onClick={() => setDraft(d => ({ ...d, status: s }))}
                disabled={u.isYou}
                style={{
                  flex: 1, padding: '10px 12px', borderRadius: 8,
                  border: '1px solid ' + (active ? (pending ? 'var(--amber)' : tone) : 'var(--line)'),
                  background: active ? (pending ? 'var(--amber)' : tone) : 'transparent',
                  color: active ? (pending ? '#1A1714' : '#FFF') : 'var(--ink-2)',
                  fontSize: 12.5, fontWeight: 500,
                  cursor: u.isYou ? 'not-allowed' : 'pointer',
                  opacity: u.isYou ? 0.5 : 1,
                }}>
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Save / discard bar — appears when draft has unsaved changes */}
      {dirty && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 14px', borderRadius: 10,
          background: 'var(--amber-tint)',
          border: '1px solid var(--amber)',
          animation: 'pillIn 220ms var(--ease-out) both',
        }}>
          <span style={{ color: 'var(--amber)', flexShrink: 0 }}><Ico.warn/></span>
          <div style={{ flex: 1, fontSize: 12.5, color: 'var(--ink-2)' }}>
            <strong style={{ color: 'var(--ink)' }}>Unsaved changes.</strong>{' '}
            {[
              draft.role !== u.role && `role → ${draft.role}`,
              draft.status !== u.status && `status → ${draft.status}`,
            ].filter(Boolean).join(' · ')}
          </div>
          <button onClick={onDiscard} style={{
            padding: '7px 12px', borderRadius: 7, border: '1px solid var(--line-strong)',
            background: 'transparent', color: 'var(--ink-2)',
            fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
          }}>Discard</button>
          <button onClick={onSave} style={{
            padding: '7px 14px', borderRadius: 7, border: 0,
            background: 'var(--ink)', color: 'var(--paper)',
            fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 6,
          }}>
            <Ico.check/> Save changes
          </button>
        </div>
      )}

      {/* Account stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        <DetailStat label="Joined"      value={u.joined}/>
        <DetailStat label="Last active" value={u.lastActive}/>
        <DetailStat label="Role"        value={u.role}/>
      </div>

      {!isStaff && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
          <DetailStat label="Active borrows" value={u.borrows} tone={u.borrows > 0 ? 'amber' : null}/>
          <DetailStat label="Outstanding fines" value={`$${u.fines.toFixed(2)}`} tone={u.fines > 0 ? 'stamp' : null}/>
        </div>
      )}

      {u.status === 'Suspended' && (
        <div style={{
          padding: 14, borderRadius: 10,
          background: 'var(--stamp-tint)', color: 'var(--stamp)',
          fontSize: 12.5, display: 'flex', gap: 10,
        }}>
          <span style={{ flexShrink: 0 }}><Ico.warn/></span>
          <div style={{ color: 'var(--ink-2)' }}>
            <strong style={{ color: 'var(--ink)' }}>Account suspended.</strong>{' '}
            Borrow rights and new reservations are blocked. Member can still return books.
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{
        display: 'flex', gap: 8, paddingTop: 16, borderTop: '1px solid var(--line)',
      }}>
        <button onClick={() => setAuditOpen(true)} style={{
          flex: 1,
          padding: '10px 14px', borderRadius: 8,
          border: '1px solid var(--line-strong)',
          background: 'var(--card)', color: 'var(--ink)',
          fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          transition: 'background-color 160ms var(--ease-out)',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--inset)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'var(--card)'; }}>
          <Ico.clock/> View audit log
        </button>
        <button
          onClick={() => !u.isYou && setDeleteConfirm(true)}
          disabled={u.isYou}
          title={u.isYou ? 'You cannot delete your own account' : 'Permanently delete this account'}
          style={{
            padding: '10px 14px', borderRadius: 8,
            border: '1px solid ' + (u.isYou ? 'var(--line)' : 'var(--stamp-tint)'),
            background: 'transparent',
            color: u.isYou ? 'var(--ink-4)' : 'var(--stamp)',
            fontSize: 12.5, fontWeight: 500,
            cursor: u.isYou ? 'not-allowed' : 'pointer',
            opacity: u.isYou ? 0.5 : 1,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'background-color 160ms var(--ease-out)',
          }}
          onMouseEnter={e => { if (!u.isYou) e.currentTarget.style.background = 'var(--stamp-tint)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
          Delete
        </button>
      </div>

      <UserAuditPanel
        open={auditOpen}
        u={u}
        onClose={() => setAuditOpen(false)}
      />

      <DeleteUserModal
        open={deleteConfirm}
        u={u}
        onClose={() => setDeleteConfirm(false)}
        onConfirm={() => { setDeleteConfirm(false); onDelete && onDelete(u.id); }}
      />
    </div>
  );
}

// Inline "Saved · just now" pulse — pairs with the toast for quick reassurance
function SavedTag() {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '2px 8px', borderRadius: 999,
      background: 'var(--moss-tint)', color: 'var(--moss)',
      fontSize: 10.5, fontWeight: 600, letterSpacing: '0.04em',
      animation: 'pillIn 240ms var(--ease-out) both',
    }}>
      <span style={{
        width: 5, height: 5, borderRadius: '50%', background: 'var(--moss)',
        animation: 'savedPulse 1.4s ease-in-out infinite',
      }}/>
      SAVED · JUST NOW
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// Per-user audit log — slide-over panel showing all admin events
// that involve this user (as actor or entity). Re-uses the audit
// row component so styling stays consistent with the main log.
// ─────────────────────────────────────────────────────────────
function UserAuditPanel({ open, u, onClose }) {
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  const [filter, setFilter] = React.useState('all'); // all | byUser | aboutUser
  React.useEffect(() => {
    let t;
    if (open) {
      setMounted(true);
      setFilter('all');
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
  if (!mounted || !u) return null;

  // Match events where this user is either the actor or the entity (e.g. role change)
  const byUser    = ADMIN_AUDIT.filter(ev => ev.actor === u.id);
  const aboutUser = ADMIN_AUDIT.filter(ev => ev.entity === u.id);
  const all       = ADMIN_AUDIT.filter(ev => ev.actor === u.id || ev.entity === u.id);
  const events = filter === 'byUser' ? byUser : filter === 'aboutUser' ? aboutUser : all;

  // Group events by date for sticky-header rendering
  const grouped = events.reduce((acc, ev) => {
    const date = ev.ts.slice(0, 10);
    (acc[date] = acc[date] || []).push(ev);
    return acc;
  }, {});

  return (
    <>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0, zIndex: 70,
        background: shown ? 'rgba(15,14,12,0.42)' : 'rgba(15,14,12,0)',
        backdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        WebkitBackdropFilter: shown ? 'blur(6px)' : 'blur(0)',
        transition: 'background-color 240ms var(--ease-out), backdrop-filter 240ms var(--ease-out)',
      }}/>
      <aside style={{
        position: 'absolute', top: 0, right: 0, bottom: 0, zIndex: 71,
        width: 520, maxWidth: '100%',
        background: 'var(--surface)', borderLeft: '1px solid var(--line)',
        display: 'flex', flexDirection: 'column',
        boxShadow: '-24px 0 60px -20px rgba(0,0,0,.30)',
        transform: shown ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 280ms cubic-bezier(0.16,1,0.3,1)',
      }}>
        <header style={{
          padding: '20px 22px',
          borderBottom: '1px solid var(--line)',
          display: 'flex', alignItems: 'center', gap: 14,
        }}>
          <span style={{
            width: 40, height: 40, borderRadius: '50%',
            background: u.avatar, color: '#FFF',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 500, flexShrink: 0,
          }}>{u.initials}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>Audit log</div>
            <h2 className="display-i" style={{ fontSize: 20, margin: '2px 0 0', color: 'var(--ink)' }}>
              {u.name}
            </h2>
          </div>
          <button onClick={onClose} title="Close" style={{
            width: 34, height: 34, borderRadius: 8, border: 0,
            background: 'transparent', color: 'var(--ink-3)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Ico.close/></button>
        </header>

        {/* Filter — events tend to be small per-user, so 3 chips is enough */}
        <div style={{
          padding: '12px 22px',
          borderBottom: '1px solid var(--line)',
          display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
        }}>
          {[
            { id: 'all',        label: 'All events',  count: all.length },
            { id: 'byUser',     label: 'Performed by', count: byUser.length },
            { id: 'aboutUser',  label: 'Targeted at',  count: aboutUser.length },
          ].map(f => {
            const active = filter === f.id;
            return (
              <button key={f.id} onClick={() => setFilter(f.id)} style={{
                padding: '5px 10px', borderRadius: 999,
                border: '1px solid ' + (active ? 'var(--ink)' : 'var(--line)'),
                background: active ? 'var(--ink)' : 'transparent',
                color: active ? 'var(--paper)' : 'var(--ink-2)',
                fontSize: 11.5, fontWeight: 500, cursor: 'pointer',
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
        </div>

        <div className="athenaeum-scroll" style={{
          flex: 1, overflowY: 'auto', padding: 22,
        }}>
          {events.length === 0 ? (
            <div style={{
              padding: '60px 20px', textAlign: 'center',
              color: 'var(--ink-3)', fontSize: 13,
            }}>
              No audit events for this user.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              {Object.entries(grouped).map(([date, evs]) => (
                <div key={date}>
                  <div className="display-i" style={{
                    fontSize: 14, color: 'var(--ink-2)', marginBottom: 8,
                  }}>
                    {date === '2026-05-15' ? 'Today · May 15'
                     : date === '2026-05-14' ? 'Yesterday · May 14'
                     : date}
                  </div>
                  <div style={{
                    background: 'var(--card)', border: '1px solid var(--line)',
                    borderRadius: 12, overflow: 'hidden',
                  }}>
                    {evs.map(ev => <AuditRow key={ev.id} ev={ev} compact/>)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <footer style={{
          padding: '12px 22px', borderTop: '1px solid var(--line)',
          background: 'var(--inset)',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
            {events.length} event{events.length === 1 ? '' : 's'} · last 30 days
          </span>
          <div style={{ flex: 1 }}/>
          <button style={{
            padding: '6px 12px', borderRadius: 7, border: '1px solid var(--line)',
            background: 'var(--card)', color: 'var(--ink-2)',
            fontSize: 12, fontWeight: 500, cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 6,
          }}>
            <Ico.filter/> Export CSV
          </button>
        </footer>
      </aside>
    </>
  );
}

// Confirm-and-type modal for permanent account deletion.
// Following the convention from GitHub/Linear etc., the user must type
// the account name to confirm — prevents accidental clicks.
function DeleteUserModal({ open, u, onClose, onConfirm }) {
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  const [typed, setTyped] = React.useState('');
  React.useEffect(() => {
    let t;
    if (open) {
      setMounted(true);
      setTyped('');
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
  if (!mounted || !u) return null;
  const confirmed = typed.trim().toLowerCase() === u.name.toLowerCase();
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
          width: 460, maxWidth: '100%',
          background: 'var(--surface)', border: '1px solid var(--line)',
          borderRadius: 16, overflow: 'hidden', pointerEvents: 'auto',
          boxShadow: '0 24px 60px -20px rgba(0,0,0,.30)',
          transform: shown ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
          opacity: shown ? 1 : 0,
          transition: 'opacity 240ms var(--ease-out), transform 240ms var(--ease-out)',
        }}>
          <header style={{
            padding: '20px 22px',
            borderBottom: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{
              width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
              background: 'var(--stamp-tint)', color: 'var(--stamp)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}><Ico.warn/></span>
            <div>
              <div className="eyebrow" style={{ color: 'var(--stamp)' }}>Permanent action</div>
              <h2 className="display-i" style={{ fontSize: 22, margin: '2px 0 0', color: 'var(--ink)', lineHeight: 1.15 }}>
                Delete <span style={{ fontStyle: 'italic' }}>{u.name}</span>?
              </h2>
            </div>
          </header>
          <div style={{ padding: '20px 22px 4px' }}>
            <p style={{ fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.55, margin: 0 }}>
              This will remove the account, its borrow history, and any active reservations.
              <strong style={{ color: 'var(--ink)' }}> This cannot be undone</strong> beyond a brief grace period.
            </p>
            <div style={{
              marginTop: 14, padding: '12px 14px', borderRadius: 10,
              background: 'var(--inset)', display: 'flex', gap: 12, alignItems: 'center',
            }}>
              <span style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: u.avatar, color: '#FFF',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 500,
              }}>{u.initials}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>{u.name}</div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>
                  {u.email} · {u.role}
                </div>
              </div>
            </div>
            <label style={{ display: 'block', marginTop: 14 }}>
              <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
                TYPE <strong style={{ color: 'var(--ink)' }}>{u.name}</strong> TO CONFIRM
              </span>
              <input
                value={typed}
                onChange={e => setTyped(e.target.value)}
                placeholder={u.name}
                autoFocus
                style={{ ...inputStyle, marginTop: 6, fontFamily: 'inherit' }}
              />
            </label>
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
              onClick={onConfirm}
              disabled={!confirmed}
              style={{
                padding: '10px 20px', borderRadius: 8, border: 0,
                background: confirmed ? 'var(--stamp)' : 'var(--inset)',
                color: confirmed ? '#FFF' : 'var(--ink-3)',
                fontSize: 13, fontWeight: 500,
                cursor: confirmed ? 'pointer' : 'not-allowed',
              }}>
              Delete account permanently
            </button>
          </footer>
        </div>
      </div>
    </>
  );
}

const qaBtnStyle = {
  flex: 1, padding: '8px 10px', borderRadius: 8,
  border: '1px solid var(--line)', background: 'transparent',
  color: 'var(--ink-2)', fontSize: 12, fontWeight: 500, cursor: 'pointer',
  whiteSpace: 'nowrap',
};

function DetailStat({ label, value, tone }) {
  const toneFg = tone === 'amber' ? 'var(--amber)' : tone === 'stamp' ? 'var(--stamp)' : 'var(--ink)';
  return (
    <div style={{
      padding: '10px 12px', borderRadius: 8,
      background: 'var(--inset)',
    }}>
      <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: 14, color: toneFg, fontWeight: 500, marginTop: 4 }}>{value}</div>
    </div>
  );
}

function InviteModal({ open, onClose }) {
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0, zIndex: 60,
        background: 'rgba(15, 14, 12, 0.42)', backdropFilter: 'blur(6px)',
      }}/>
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        zIndex: 61, width: 460,
        background: 'var(--surface)', border: '1px solid var(--line)',
        borderRadius: 16, padding: 24,
        boxShadow: '0 24px 60px -20px rgba(0,0,0,.30)',
      }}>
        <div className="eyebrow">Invite</div>
        <h2 className="display-i" style={{ fontSize: 24, margin: '4px 0 18px' }}>Add a new user</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="Email"><input type="email" placeholder="user@athen.lib" style={inputStyle}/></Field>
          <Field label="Full name"><input type="text" placeholder="Eleanor Vance" style={inputStyle}/></Field>
          <Field label="Initial role">
            <div style={{ display: 'flex', gap: 6 }}>
              {['Member','Librarian','Admin'].map((r,i)=>(
                <button key={r} type="button" style={{
                  flex: 1, padding: '8px 10px', borderRadius: 6,
                  border: '1px solid ' + (i===0 ? 'var(--ink)' : 'var(--line)'),
                  background: i===0 ? 'var(--ink)' : 'transparent',
                  color: i===0 ? 'var(--paper)' : 'var(--ink-2)',
                  fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
                }}>{r}</button>
              ))}
            </div>
          </Field>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{
            padding: '10px 16px', borderRadius: 8, border: '1px solid var(--line)',
            background: 'transparent', color: 'var(--ink-2)',
            fontSize: 13, fontWeight: 500, cursor: 'pointer',
          }}>Cancel</button>
          <button onClick={onClose} style={{
            padding: '10px 16px', borderRadius: 8, border: 0,
            background: 'var(--ink)', color: 'var(--paper)',
            fontSize: 13, fontWeight: 500, cursor: 'pointer',
          }}>Send invitation</button>
        </div>
      </div>
    </>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </span>
      {children}
    </label>
  );
}

const inputStyle = {
  width: '100%', height: 38, padding: '0 12px', borderRadius: 8,
  border: '1px solid var(--line)', background: 'var(--card)',
  fontSize: 13.5, color: 'var(--ink)', fontFamily: 'inherit', outline: 'none',
  boxSizing: 'border-box',
};

Object.assign(window, { AdminConsole, ADMIN_USERS, DEFAULT_RULES, ADMIN_AUDIT, AUDIT_ACTION_LABEL, ADMIN_USER_BY_ID, qaBtnStyle, inputStyle, Field });
