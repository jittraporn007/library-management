// Librarian Dashboard — desktop interactive prototype
// Sections: Overview, Circulation (borrow/return), Holds queue, Overdue & fines

function LibrarianDashboard({ width = 1440, height = 980 }) {
  const [view, setView] = React.useState('overview');
  const [aiOpen, setAiOpen] = React.useState(false);
  const [navCollapsed, setNavCollapsed] = React.useState(false);

  return (
    <div className="athenaeum paper-texture" style={{
      width, height, overflow: 'hidden', display: 'flex',
      background: 'var(--paper)',
      position: 'relative',
    }}>
      <LibSideNav view={view} setView={setView} collapsed={navCollapsed} setCollapsed={setNavCollapsed}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <LibTopBar view={view} aiOpen={aiOpen} setAiOpen={setAiOpen}/>
        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          <main className="athenaeum-scroll" style={{
            flex: 1, overflowY: 'auto', overflowX: 'hidden',
          }}>
            <AnimatedView viewKey={view}>
              {view === 'overview' && <OverviewSection/>}
              {view === 'catalog' && <CatalogSection/>}
              {view === 'circulation' && <CirculationSection/>}
              {view === 'holds' && <HoldsSection/>}
              {view === 'overdue' && <OverdueSection/>}
            </AnimatedView>
          </main>
        </div>
      </div>
      <AIPanel open={aiOpen} setOpen={setAiOpen} context="librarian"/>
    </div>
  );
}

function LibSideNav({ view, setView, collapsed, setCollapsed }) {
  const items = [
    { id: 'overview',    label: 'Overview',    icon: Ico.chart },
    { id: 'catalog',     label: 'Catalog',     icon: Ico.book, badge: BOOKS.length },
    { id: 'circulation', label: 'Circulation', icon: Ico.scan },
    { id: 'holds',       label: 'Holds queue', icon: Ico.queue, badge: 9 },
    { id: 'overdue',     label: 'Overdue',     icon: Ico.warn, badge: OVERDUE.length, badgeTone: 'stamp' },
  ];
  return (
    <nav className="sidenav" style={{
      width: collapsed ? 68 : 240,
      background: 'var(--feature-bg)', color: 'var(--feature-fg)',
    }}>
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
            <div className="mono" style={{ fontSize: 10.5, color: '#847E73', marginTop: 2, whiteSpace: 'nowrap' }}>
              STAFF · Central Branch
            </div>
          </div>
        )}
        <SidebarToggle dark collapsed={collapsed} onClick={() => setCollapsed(c => !c)}/>
      </div>

      <div style={{ padding: collapsed ? '0 12px' : '0 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map(it => (
          <NavItem
            key={it.id}
            icon={it.icon} label={it.label}
            badge={it.badge} badgeTone={it.badgeTone}
            active={view === it.id}
            collapsed={collapsed}
            dark
            onClick={() => setView(it.id)}
          />
        ))}
      </div>

      {/* Catalog quick add */}
      <div style={{ padding: collapsed ? '12px 12px 0' : 12, marginTop: 16 }}>
        <button onClick={() => setView('catalog')} className="lift" style={{
          width: collapsed ? 44 : '100%', height: collapsed ? 44 : 'auto',
          margin: collapsed ? '0 auto' : 0,
          padding: collapsed ? 0 : '10px 12px',
          borderRadius: collapsed ? '50%' : 8, border: 0,
          background: 'var(--stamp)', color: '#FFF',
          fontSize: 13, fontWeight: 500, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          whiteSpace: 'nowrap', overflow: 'hidden',
          transition: 'width 320ms var(--ease-out), border-radius 320ms var(--ease-out)',
        }}>
          <Ico.plus/>{!collapsed && <span>Add to catalog</span>}
        </button>
      </div>

      <div className="sidenav__footer" style={{
        marginTop: 'auto', padding: collapsed ? '16px 10px 20px' : '16px 16px 20px',
        borderTop: '1px solid rgba(255,255,255,.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: '#5C2018', color: 'var(--feature-fg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 500, flexShrink: 0,
          }}>HK</div>
          {!collapsed && (
            <>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap' }}>Hana Kowalski</div>
                <div className="mono" style={{ fontSize: 10.5, color: '#847E73', whiteSpace: 'nowrap' }}>Senior librarian</div>
              </div>
              <button style={{
                width: 28, height: 28, borderRadius: 6, border: 0, background: 'transparent',
                color: '#847E73', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Ico.settings/></button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function LibTopBar({ view, aiOpen, setAiOpen }) {
  const titles = {
    overview: 'Today · Friday, May 15',
    catalog: 'Book catalog',
    circulation: 'Circulation desk',
    holds: 'Reservation queues',
    overdue: 'Overdue & fines',
  };
  return (
    <header style={{
      height: 64, display: 'flex', alignItems: 'center',
      padding: '0 32px', gap: 24,
      borderBottom: '1px solid var(--line)', background: 'var(--surface)',
    }}>
      <h1 className="display-i" style={{ fontSize: 24, margin: 0, color: 'var(--ink-2)' }}>
        {titles[view]}
      </h1>
      <div style={{ flex: 1 }}/>
      <AIPanelTrigger open={aiOpen} onClick={() => setAiOpen(o => !o)}/>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 12px', borderRadius: 999, background: 'var(--moss-tint)',
        color: 'var(--moss)', fontSize: 12, fontWeight: 500,
      }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--moss)' }}/>
        Live · 12 staff signed in
      </div>
      <button style={{
        width: 40, height: 40, borderRadius: 8, border: '1px solid var(--line)',
        background: 'var(--card)', cursor: 'pointer', position: 'relative',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)',
      }}>
        <Ico.bell/>
        <span style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', background: 'var(--stamp)' }}/>
      </button>
    </header>
  );
}

Object.assign(window, { LibrarianDashboard });
