// AIPanel — floating overlay that sits on top of content (does not push layout).
// The trigger button lives in the host's header; this component renders the
// panel itself when `open` is true.

function AIPanel({ open, setOpen, context = 'member' }) {
  const suggestions = context === 'member' ? AI_SUGGESTIONS_MEMBER : AI_SUGGESTIONS_LIBRARIAN;
  const [messages, setMessages] = React.useState(() =>
    context === 'member' ? [
      { role: 'assistant', text: 'Good afternoon, Eleanor. You have one book due in three days — *Clean Code*. Anything I can help with?' },
    ] : [
      { role: 'assistant', text: 'Good afternoon. Today: 247 borrows logged, 14 overdue, 3 holds ready for pickup. Want a summary?' },
    ]
  );
  const [input, setInput] = React.useState('');
  const send = (text) => {
    const t = (text ?? input).trim();
    if (!t) return;
    setMessages(m => [...m, { role: 'user', text: t }, { role: 'assistant', text: scriptedReply(t, context), pending: true }]);
    setInput('');
  };

  // Mount-while-animating-out support
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false); // controls slide/fade in
  React.useEffect(() => {
    let t;
    if (open) {
      setMounted(true);
      // double rAF so initial styles paint, then transition to "shown"
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    } else if (mounted) {
      setShown(false);
      t = setTimeout(() => setMounted(false), 280);
    }
    return () => clearTimeout(t);
  }, [open]);

  // Close on Escape
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop — blur + dim, click to close */}
      <div
        onClick={() => setOpen(false)}
        style={{
          position: 'absolute', inset: 0, zIndex: 39,
          background: shown ? 'rgba(15, 14, 12, 0.32)' : 'rgba(15, 14, 12, 0)',
          backdropFilter: shown ? 'blur(6px)' : 'blur(0px)',
          WebkitBackdropFilter: shown ? 'blur(6px)' : 'blur(0px)',
          transition: 'background-color 280ms var(--ease-out), backdrop-filter 280ms var(--ease-out), -webkit-backdrop-filter 280ms var(--ease-out)',
          cursor: 'pointer',
        }}
        aria-hidden
      />

      {/* Panel — full-height, slides in from the right */}
      <aside
        className="ai-panel-float"
        style={{
          position: 'absolute',
          top: 0, right: 0, bottom: 0,
          width: 400, maxWidth: '100%',
          background: 'var(--surface)',
          borderLeft: '1px solid var(--line)',
          boxShadow: '-24px 0 60px -20px rgba(0,0,0,0.25), -8px 0 24px -8px rgba(0,0,0,0.12)',
          display: 'flex', flexDirection: 'column',
          minHeight: 0,
          zIndex: 40,
          overflow: 'hidden',
          transform: shown ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      >
      <header style={{
        padding: '18px 16px 18px 20px',
        borderBottom: '1px solid var(--line)',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'var(--ink)', color: 'var(--paper)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Ico.sparkle/>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>
            Ask Athenæum
          </div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--moss)' }}/>
            online · {context} mode
          </div>
        </div>
        <button onClick={() => setOpen(false)} title="Close (Esc)" style={{
          width: 36, height: 36, borderRadius: 8, border: 0, background: 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--ink-3)', cursor: 'pointer',
        }}><Ico.close/></button>
      </header>

      <div className="athenaeum-scroll" style={{
        flex: 1, overflowY: 'auto', padding: '20px',
        display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        {messages.map((m, i) => <Bubble key={i} msg={m} context={context}/>)}

        {messages.length <= 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Try asking</div>
            {suggestions.map((s,i) => (
              <button key={i} onClick={() => send(s)} style={{
                padding: '10px 12px', borderRadius: 8,
                border: '1px solid var(--line)', background: 'var(--card)',
                textAlign: 'left', fontSize: 12.5, lineHeight: 1.4,
                color: 'var(--ink-2)', cursor: 'pointer',
              }}>{s}</button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={e => { e.preventDefault(); send(); }} style={{
        padding: 14, borderTop: '1px solid var(--line)',
        display: 'flex', gap: 8, alignItems: 'center',
      }}>
        <input
          value={input} onChange={e => setInput(e.target.value)}
          placeholder="Ask anything…"
          style={{
            flex: 1, height: 40, padding: '0 14px', borderRadius: 999,
            border: '1px solid var(--line)', background: 'var(--card)', color: 'var(--ink)',
            fontFamily: 'inherit', fontSize: 13, outline: 'none',
          }}
        />
        <button type="submit" disabled={!input.trim()} style={{
          width: 40, height: 40, borderRadius: '50%', border: 0,
          background: input.trim() ? 'var(--ink)' : 'var(--inset)',
          color: input.trim() ? 'var(--paper)' : 'var(--ink-3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: input.trim() ? 'pointer' : 'not-allowed',
        }}><Ico.send/></button>
      </form>
      </aside>
    </>
  );
}

// Header trigger — reusable in TopBar / LibTopBar
function AIPanelTrigger({ open, onClick, dark = false, iconOnly = false }) {
  if (iconOnly) {
    return (
      <button
        onClick={onClick}
        title={open ? 'Hide assistant' : 'Ask Athenæum'}
        aria-label="Ask Athenæum"
        style={{
          width: 40, height: 40, borderRadius: '50%',
          border: '1px solid ' + (dark ? 'rgba(255,255,255,.10)' : 'var(--line)'),
          background: open
            ? (dark ? 'rgba(255,255,255,.06)' : 'var(--inset)')
            : (dark ? 'transparent' : 'var(--surface)'),
          color: dark ? 'var(--feature-fg)' : 'var(--ink)',
          cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background-color 200ms var(--ease-out), border-color 200ms var(--ease-out)',
        }}
      >
        <Ico.sparkle/>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      title={open ? 'Hide assistant' : 'Ask Athenæum'}
      style={{
        height: 36, padding: '0 12px 0 8px',
        display: 'inline-flex', alignItems: 'center', gap: 8,
        borderRadius: 999,
        border: '1px solid ' + (dark ? 'rgba(255,255,255,.10)' : 'var(--line)'),
        background: open
          ? (dark ? 'rgba(255,255,255,.06)' : 'var(--inset)')
          : (dark ? 'transparent' : 'var(--surface)'),
        color: dark ? 'var(--feature-fg)' : 'var(--ink)',
        fontSize: 13, fontWeight: 500, cursor: 'pointer',
        transition: 'background-color 200ms var(--ease-out), border-color 200ms var(--ease-out)',
      }}
    >
      <span style={{
        width: 24, height: 24, borderRadius: '50%',
        background: dark ? 'var(--feature-fg)' : 'var(--ink)',
        color: dark ? 'var(--feature-bg)' : 'var(--paper)',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Ico.sparkle/>
      </span>
      <span>Ask Athenæum</span>
    </button>
  );
}

function Bubble({ msg, context }) {
  if (msg.role === 'user') {
    return (
      <div style={{ alignSelf: 'flex-end', maxWidth: '85%' }}>
        <div style={{
          background: 'var(--ink)', color: 'var(--paper)',
          padding: '10px 14px', borderRadius: '14px 14px 4px 14px',
          fontSize: 13.5, lineHeight: 1.45,
        }}>{msg.text}</div>
      </div>
    );
  }
  return (
    <div style={{ alignSelf: 'flex-start', maxWidth: '90%' }}>
      <div style={{
        background: 'var(--card)', color: 'var(--ink)',
        border: '1px solid var(--line)',
        padding: '12px 14px', borderRadius: '14px 14px 14px 4px',
        fontSize: 13.5, lineHeight: 1.5,
      }}>
        <RichAssistantText text={msg.text} context={context}/>
      </div>
    </div>
  );
}

// Render *italics* + show a "card" for some recognized keywords.
function RichAssistantText({ text, context }) {
  // Split on *…*
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p,i) =>
        p.startsWith('*') && p.endsWith('*')
          ? <em key={i} style={{ fontFamily: 'var(--display)', fontStyle: 'italic', fontSize: 14.5 }}>{p.slice(1,-1)}</em>
          : <span key={i}>{p}</span>
      )}
    </>
  );
}

// Hard-coded "scripted" answers so the demo feels alive without API calls.
function scriptedReply(input, context) {
  const q = input.toLowerCase();
  if (context === 'member') {
    if (q.includes('fine') || q.includes('owe')) {
      return 'You currently owe *$4.00* — a single overdue charge on *The Goldfinch*. Your borrow rights are paused until it\'s paid.';
    }
    if (q.includes('due') || q.includes('return')) {
      return 'Your next book due is *Project Hail Mary*, currently 3 days overdue. *Clean Code* is due in 3 days, and *Klara and the Sun* on May 24.';
    }
    if (q.includes('recommend') || q.includes('like')) {
      return 'For readers who loved *Project Hail Mary*, I\'d suggest *A Brief History of Time* (available) or *Klara and the Sun* (you have it!). Both share the lonely-protagonist-meets-cosmos thread.';
    }
    if (q.includes('system') || q.includes('engineer')) {
      return 'In our engineering shelf right now: *The Pragmatic Programmer* (2 copies), *Refactoring* (1 copy), and *Designing Data-Intensive Applications* (1 copy). *Clean Code* is fully borrowed — want me to reserve it?';
    }
    return 'I can search the catalog, explain a fine, recommend titles, or check your due dates. What would help?';
  }
  // librarian
  if (q.includes('overdue')) return '14 books are overdue today, totaling *$73* in accrued fines. The longest is *The Goldfinch* held by Priya Sharma (14 days). Want me to draft reminders?';
  if (q.includes('fine') || q.includes('unpaid')) return '6 members have unpaid fines (total *$219*). Largest: Diego Romero ($48). I can prepare a follow-up list.';
  if (q.includes('popular') || q.includes('borrow')) return 'Today\'s most-borrowed: *Project Hail Mary* (4 checkouts), *Pachinko* (3), *Educated* (3). This week\'s trend is up 12% over last.';
  if (q.includes('draft') || q.includes('reminder')) return 'Drafted. Subject: "Your borrowed copy of *Project Hail Mary* is overdue." Body keeps a warm, library tone and includes a one-tap renew link. Ready to review?';
  return 'I can summarize today\'s metrics, list overdue books or unpaid fines, recommend acquisitions, or draft member communications. Where would you like to start?';
}

Object.assign(window, { AIPanel, AIPanelTrigger });
