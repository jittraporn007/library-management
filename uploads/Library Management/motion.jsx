// Motion helpers — shared across member portal & librarian shell
// - AnimatedView: crossfade + slide between page views
// - Collapsible:  smooth height-animated open/close for any panel
// - SidebarFrame: shared collapsible nav frame with chevron toggle
// - NavItem:      themed nav button with hover indicator + collapsed mode

// ─────────────────────────────────────────────────────────────
// AnimatedView — swap children with a fade+slide on key change
// ─────────────────────────────────────────────────────────────
function AnimatedView({ viewKey, children, duration = 200 }) {
  const [display, setDisplay] = React.useState({ key: viewKey, node: children });
  const [entering, setEntering] = React.useState(true);
  const timer = React.useRef(null);

  React.useEffect(() => {
    if (viewKey !== display.key) {
      setEntering(false); // start exit
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setDisplay({ key: viewKey, node: children });
        // Force reflow then enter
        requestAnimationFrame(() => requestAnimationFrame(() => setEntering(true)));
      }, duration);
    } else {
      // Same view, content may have changed (e.g. selected book id)
      setDisplay({ key: viewKey, node: children });
    }
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line
  }, [viewKey, children]);

  return (
    <div
      style={{
        minHeight: '100%',
        opacity: entering ? 1 : 0,
        transform: entering ? 'translateY(0)' : 'translateY(6px)',
        transition: `opacity ${duration}ms cubic-bezier(0.16,1,0.3,1), transform ${duration + 60}ms cubic-bezier(0.16,1,0.3,1)`,
        willChange: 'opacity, transform',
      }}
    >
      {display.node}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Collapsible — height-animated open/close
// ─────────────────────────────────────────────────────────────
function Collapsible({ open, children, duration = 280 }) {
  const innerRef = React.useRef(null);
  const [height, setHeight] = React.useState(open ? 'auto' : 0);
  const [mountedOpen, setMountedOpen] = React.useState(open);

  React.useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const target = inner.scrollHeight;
    if (open) {
      setMountedOpen(true);
      setHeight(target);
      const t = setTimeout(() => setHeight('auto'), duration);
      return () => clearTimeout(t);
    } else {
      // Snap to current px height first so we can animate to 0
      setHeight(target);
      requestAnimationFrame(() => requestAnimationFrame(() => setHeight(0)));
      const t = setTimeout(() => setMountedOpen(false), duration);
      return () => clearTimeout(t);
    }
  }, [open, duration]);

  return (
    <div
      style={{
        height,
        overflow: 'hidden',
        transition: `height ${duration}ms cubic-bezier(0.16,1,0.3,1), opacity ${duration}ms ease`,
        opacity: open ? 1 : 0,
      }}
      aria-hidden={!open}
    >
      <div ref={innerRef}>{children}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SidebarToggle — small chevron button for collapse/expand
// ─────────────────────────────────────────────────────────────
function SidebarToggle({ collapsed, onClick, dark = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      style={{
        width: 26, height: 26, borderRadius: 8,
        border: dark ? '1px solid rgba(255,255,255,.10)' : '1px solid var(--line)',
        background: dark ? 'rgba(255,255,255,.04)' : 'var(--surface)',
        color: dark ? '#B8B0A0' : 'var(--ink-3)',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'transform 280ms cubic-bezier(0.16,1,0.3,1), background-color 200ms ease, color 200ms ease',
        flexShrink: 0,
      }}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
        style={{
          transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 320ms cubic-bezier(0.16,1,0.3,1)',
        }}>
        <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// NavItem — sidebar item with hover indicator, active state,
// and a collapsed (icon-only) mode
// ─────────────────────────────────────────────────────────────
function NavItem({ icon: Icon, label, active, badge, badgeTone, onClick, collapsed, dark = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`nav-item ${dark ? 'nav-item--dark' : ''} ${active ? 'is-active' : ''} ${collapsed ? 'is-collapsed' : ''}`}
    >
      <span className="nav-item__icon"><Icon/></span>
      <span className="nav-item__label">{label}</span>
      {badge != null && badge !== 0 && (
        <span className={`nav-item__badge ${badgeTone === 'stamp' ? 'is-stamp' : ''} ${badgeTone === 'unpaid' ? 'is-stamp' : ''}`}>
          {badge}
        </span>
      )}
    </button>
  );
}

Object.assign(window, {
  AnimatedView,
  Collapsible,
  SidebarToggle,
  NavItem,
});
