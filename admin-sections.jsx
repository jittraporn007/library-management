// Admin sections: Library Rules (configurable policy) + Audit Log
// Loaded after admin-console.jsx — uses helpers exported to window from there.

// ─────────────────────────────────────────────────────────────
// LIBRARY RULES
// Configurable borrow, fine, and reservation policy.
// All numeric controls have an inline preview so the admin sees
// the downstream effect of each change in plain language.
// ─────────────────────────────────────────────────────────────
function AdminRules({ rules, setRules }) {
  const [draft, setDraft] = React.useState(rules);
  const [savedAt, setSavedAt] = React.useState('May 13, 17:41');
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState(null);

  const dirty = JSON.stringify(draft) !== JSON.stringify(rules);

  const setField = (k, v) => setDraft(d => ({ ...d, [k]: v }));

  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setRules(draft);
      setSavedAt('just now · Akira Tanaka');
      setSaving(false);
      setToast('Policy updated · v1.5');
      setTimeout(() => setToast(null), 2400);
    }, 700);
  };

  const reset = () => setDraft(rules);

  return (
    <div style={{ padding: '24px 32px 100px', maxWidth: 1100, margin: '0 auto', position: 'relative' }}>
      {/* Header strip with metadata */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28,
        padding: '14px 18px', background: 'var(--card)',
        border: '1px solid var(--line)', borderRadius: 12,
      }}>
        <span style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'var(--plum-tint)', color: 'var(--plum)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}><Ico.settings/></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>Library policy · v1.4</div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>
            Last updated {savedAt}
          </div>
        </div>
        <div style={{
          padding: '5px 10px', borderRadius: 999,
          background: dirty ? 'var(--amber-tint)' : 'var(--inset)',
          color: dirty ? 'var(--amber)' : 'var(--ink-3)',
          fontSize: 11.5, fontWeight: 500,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          {dirty ? (
            <>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--amber)' }}/>
              Unsaved changes
            </>
          ) : (
            <>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--moss)' }}/>
              Live
            </>
          )}
        </div>
      </div>

      {/* Three rule cards */}
      <RuleCard
        eyebrow="01"
        title="Borrowing rules"
        sub="How long members may keep a book and how many they may hold at once."
      >
        <RuleSlider
          label="Borrow duration"      unit="days"
          value={draft.borrowDays}     onChange={v => setField('borrowDays', v)}
          min={1} max={60} step={1}
          preview={`A borrowed book is now due in ${draft.borrowDays} days.`}
        />
        <RuleStepper
          label="Max books per member" unit="books"
          value={draft.maxBorrowBooks} onChange={v => setField('maxBorrowBooks', v)}
          min={1} max={20}
          preview={`Members may borrow up to ${draft.maxBorrowBooks} titles concurrently.`}
        />
        <RuleStepper
          label="Grace period before fine" unit={draft.gracePeriod === 1 ? 'day' : 'days'}
          value={draft.gracePeriod}     onChange={v => setField('gracePeriod', v)}
          min={0} max={7}
          preview={draft.gracePeriod === 0
            ? 'Fines accrue immediately the day after the due date.'
            : `No fine for the first ${draft.gracePeriod} day${draft.gracePeriod === 1 ? '' : 's'} overdue.`}
        />
      </RuleCard>

      <RuleCard
        eyebrow="02"
        title={<>Borrow Now <span style={{ fontSize: 18, color: 'var(--ink-3)', fontStyle: 'normal', fontFamily: 'var(--sans)', fontWeight: 400 }}>· self-service pickup</span></>}
        sub={<>Members can request an available copy online, then come to the desk to be approved. Distinct from the queue-based reservation flow below.</>}
      >
        <RuleSlider
          label="Pickup window after request" unit="hours"
          value={draft.borrowRequestExpireHours} onChange={v => setField('borrowRequestExpireHours', v)}
          min={2} max={96} step={2}
          preview={`Member has ${draft.borrowRequestExpireHours} hours to come to the desk before the request auto-expires and the copy returns to the catalog.`}
        />
        <RuleStepper
          label="Max pending borrow requests" unit="requests"
          value={draft.maxPendingBorrowRequests} onChange={v => setField('maxPendingBorrowRequests', v)}
          min={1} max={10}
          preview={`A member may have at most ${draft.maxPendingBorrowRequests} outstanding pickup request${draft.maxPendingBorrowRequests === 1 ? '' : 's'} alongside their active borrows.`}
        />
        {/* Inline lifecycle explainer */}
        <div style={{
          padding: '12px 14px', borderRadius: 8,
          background: 'var(--inset)', display: 'flex', alignItems: 'center', gap: 10,
          flexWrap: 'wrap',
        }}>
          <span className="mono" style={{
            fontSize: 10, padding: '3px 6px', borderRadius: 3,
            background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em',
          }}>LIFECYCLE</span>
          <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-2)' }}>
            Available
            <span style={{ color: 'var(--ink-3)', margin: '0 6px' }}>→</span>
            <span style={{ color: 'var(--amber)', fontWeight: 600 }}>PendingBorrow</span>
            <span style={{ color: 'var(--ink-3)', margin: '0 6px' }}>→</span>
            <span style={{ color: 'var(--moss)', fontWeight: 600 }}>Borrowed</span>
            <span style={{ color: 'var(--ink-3)', margin: '0 10px 0 6px' }}>/</span>
            <span style={{ color: 'var(--stamp)', fontWeight: 600 }}>Expired</span>
            <span style={{ color: 'var(--ink-3)', margin: '0 6px' }}>→</span>
            Available
          </span>
        </div>
      </RuleCard>

      <RuleCard
        eyebrow="03"
        title="Renew rules"
        sub="Member-initiated extension of an active loan. Each successful renew adds the configured days to the due date."
      >
        <RuleStepper
          label="Max renewals per loan" unit={draft.maxRenewals === 1 ? 'time' : 'times'}
          value={draft.maxRenewals} onChange={v => setField('maxRenewals', v)}
          min={0} max={10}
          preview={draft.maxRenewals === 0
            ? 'Renewing is disabled across the library.'
            : `A loan can be renewed at most ${draft.maxRenewals} time${draft.maxRenewals === 1 ? '' : 's'} before it must be returned.`}
        />
        <RuleSlider
          label="Days added per renew" unit="days"
          value={draft.renewExtendDays} onChange={v => setField('renewExtendDays', v)}
          min={1} max={30} step={1}
          preview={`Each successful renew extends the due date by ${draft.renewExtendDays} day${draft.renewExtendDays === 1 ? '' : 's'}.`}
        />

        {/* Fixed rules — invariants of the system, not configurable */}
        <div style={{
          padding: '12px 14px', borderRadius: 8,
          background: 'var(--inset)', display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span className="mono" style={{
            fontSize: 10, padding: '3px 6px', borderRadius: 3,
            background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em',
          }}>FIXED</span>
          <div style={{ flex: 1, fontSize: 12.5, color: 'var(--ink-2)' }}>
            <strong style={{ color: 'var(--ink)' }}>Overdue loans cannot be renewed.</strong>{' '}
            Member must return the book before borrowing again.
          </div>
        </div>

        <div style={{
          padding: '12px 14px', borderRadius: 8,
          background: 'var(--inset)', display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span className="mono" style={{
            fontSize: 10, padding: '3px 6px', borderRadius: 3,
            background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em',
          }}>FIXED</span>
          <div style={{ flex: 1, fontSize: 12.5, color: 'var(--ink-2)' }}>
            <strong style={{ color: 'var(--ink)' }}>Renew is blocked when a reservation is queued.</strong>{' '}
            Queue holds always take priority — this rule cannot be disabled.
          </div>
        </div>
        <div style={{
          padding: '12px 14px', borderRadius: 8,
          background: 'var(--inset)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
        }}>
          <span className="mono" style={{
            fontSize: 10, padding: '3px 6px', borderRadius: 3,
            background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em',
          }}>LIFECYCLE</span>
          <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-2)' }}>
            <span style={{ color: 'var(--amber)', fontWeight: 600 }}>Borrowed</span>
            <span style={{ color: 'var(--ink-3)', margin: '0 6px' }}>→</span>
            validate
            <span style={{ color: 'var(--ink-3)', margin: '0 6px' }}>→</span>
            <span style={{ color: 'var(--moss)', fontWeight: 600 }}>Extend dueDate · renewCount++</span>
            <span style={{ color: 'var(--ink-3)', margin: '0 10px 0 6px' }}>/</span>
            <span style={{ color: 'var(--stamp)', fontWeight: 600 }}>Rejected</span>
            <span style={{ color: 'var(--ink-3)', margin: '0 6px' }}>(notify reason)</span>
          </span>
        </div>
      </RuleCard>

      <RuleCard
        eyebrow="04"
        title="Fine rules"
        sub="What members pay for overdue or lost items."
      >
        <RuleSlider
          label="Fine per overdue day" unit="USD"
          value={draft.finePerDay}     onChange={v => setField('finePerDay', v)}
          min={0} max={5} step={0.25} format={v => '$' + v.toFixed(2)}
          preview={`A book returned 3 days late accrues $${(draft.finePerDay * Math.max(0, 3 - draft.gracePeriod)).toFixed(2)}.`}
        />
        <RuleSlider
          label="Maximum fine"         unit="USD"
          value={draft.maxFineAmount}  onChange={v => setField('maxFineAmount', v)}
          min={5} max={100} step={5} format={v => '$' + v.toFixed(0)}
          preview={`Accounts auto-suspend on reaching $${draft.maxFineAmount.toFixed(0)} in fines.`}
        />
        <RuleToggle
          label="Allow borrowing with unpaid fine"
          value={draft.allowBorrowWithUnpaidFine}
          onChange={v => setField('allowBorrowWithUnpaidFine', v)}
          on="Borrow rights pause when any fine is unpaid."
          off="Borrow rights pause when any fine is unpaid."
        />
      </RuleCard>

      <RuleCard
        eyebrow="05"
        title="Reservation rules"
        sub="Queue-based holds for unavailable copies. (For direct requests on available copies, see Borrow Now above.)"
      >
        <RuleSlider
          label="Pickup expiry"      unit="hours"
          value={draft.reservationExpireHours} onChange={v => setField('reservationExpireHours', v)}
          min={2} max={72} step={2}
          preview={`Once a book is ready, the member has ${draft.reservationExpireHours} hours to collect it before the hold passes to the next person in queue.`}
        />
        <RuleStepper
          label="Max active reservations per member"
          unit="reservations"
          value={draft.maxActiveReservations}
          onChange={v => setField('maxActiveReservations', v)}
          min={1} max={10}
          preview={`A member may hold up to ${draft.maxActiveReservations} books at one time.`}
        />
        <RuleToggle
          label="Prevent duplicate reservations"
          value={draft.preventDuplicateReservation}
          onChange={v => setField('preventDuplicateReservation', v)}
          on="The same title cannot be reserved twice by one member."
          off="Members may queue for the same title more than once."
        />
        <RuleToggle
          label="Block reservation while fine unpaid"
          value={draft.blockReservationOnFine}
          onChange={v => setField('blockReservationOnFine', v)}
          on="Members with unpaid fines cannot create new reservations."
          off="Reservations are allowed regardless of fine status."
        />

        {/* Queue strategy — informational, not editable */}
        <div style={{
          padding: '12px 14px', borderRadius: 8,
          background: 'var(--inset)', display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span className="mono" style={{
            fontSize: 10, padding: '3px 6px', borderRadius: 3,
            background: 'var(--ink)', color: 'var(--paper)', letterSpacing: '0.06em',
          }}>FIXED</span>
          <div style={{ flex: 1, fontSize: 12.5, color: 'var(--ink-2)' }}>
            Queue strategy is <strong style={{ color: 'var(--ink)' }}>First-Come, First-Served</strong>.
            Members are notified in queue order when a copy becomes available.
          </div>
        </div>
      </RuleCard>

      {/* Sticky save bar */}
      <div style={{
        position: 'sticky', bottom: 16, marginTop: 32,
        background: 'var(--card)', border: '1px solid var(--line)',
        borderRadius: 12, padding: '12px 18px',
        display: 'flex', alignItems: 'center', gap: 12,
        boxShadow: '0 18px 36px -16px rgba(0,0,0,0.18)',
        zIndex: 5,
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink)' }}>
            {dirty ? 'Review and publish policy changes' : 'No pending changes'}
          </div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>
            Changes take effect at next borrow / return validation
          </div>
        </div>
        <button onClick={reset} disabled={!dirty} style={{
          padding: '9px 14px', borderRadius: 8,
          border: '1px solid var(--line)',
          background: 'transparent',
          color: dirty ? 'var(--ink-2)' : 'var(--ink-4)',
          fontSize: 13, fontWeight: 500,
          cursor: dirty ? 'pointer' : 'not-allowed',
        }}>Discard</button>
        <button onClick={save} disabled={!dirty || saving} style={{
          padding: '9px 18px', borderRadius: 8, border: 0,
          background: dirty ? 'var(--ink)' : 'var(--inset)',
          color: dirty ? 'var(--paper)' : 'var(--ink-3)',
          fontSize: 13, fontWeight: 500,
          cursor: dirty && !saving ? 'pointer' : 'not-allowed',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          {saving && (
            <svg width="13" height="13" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity=".25"/>
              <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
            </svg>
          )}
          {saving ? 'Publishing…' : 'Publish changes'}
        </button>
      </div>

      {toast && (
        <div style={{
          position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          padding: '10px 18px', borderRadius: 999,
          background: 'var(--ink)', color: 'var(--paper)',
          fontSize: 13, fontWeight: 500,
          boxShadow: '0 8px 24px -8px rgba(0,0,0,.25)',
          zIndex: 90,
          display: 'flex', alignItems: 'center', gap: 8,
          animation: 'pillIn 220ms var(--ease-out) both',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--moss)' }}/>
          {toast}
        </div>
      )}
    </div>
  );
}

function RuleCard({ eyebrow, title, sub, children }) {
  return (
    <section style={{
      background: 'var(--card)', border: '1px solid var(--line)',
      borderRadius: 12, padding: 28, marginBottom: 18,
      display: 'grid', gridTemplateColumns: '260px 1fr', gap: 32,
    }}>
      <div>
        <div className="mono" style={{
          fontSize: 11, color: 'var(--ink-3)', letterSpacing: '0.06em',
        }}>RULE · {eyebrow}</div>
        <h3 className="display-i" style={{ fontSize: 26, margin: '6px 0 8px', lineHeight: 1.15, color: 'var(--ink)' }}>
          {title}
        </h3>
        <div style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.5 }}>{sub}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {children}
      </div>
    </section>
  );
}

function RuleSlider({ label, unit, value, min, max, step = 1, onChange, preview, format }) {
  const pct = ((value - min) / (max - min)) * 100;
  const display = format ? format(value) : value;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span className="display" style={{ fontSize: 28, color: 'var(--ink)', lineHeight: 1 }}>
            {display}
          </span>
          <span style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{unit}</span>
        </div>
      </div>
      <div style={{ position: 'relative', height: 28, display: 'flex', alignItems: 'center' }}>
        <div style={{
          position: 'absolute', left: 0, right: 0, height: 4, borderRadius: 2,
          background: 'var(--inset)',
        }}>
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0,
            width: `${pct}%`, background: 'var(--ink)', borderRadius: 2,
          }}/>
        </div>
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          style={{
            position: 'absolute', left: 0, right: 0, width: '100%',
            margin: 0, padding: 0, background: 'transparent',
            WebkitAppearance: 'none', appearance: 'none',
            cursor: 'pointer',
          }}
        />
      </div>
      <div style={{
        display: 'flex', justifyContent: 'space-between', marginTop: 6,
        fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--ink-3)',
      }}>
        <span>{format ? format(min) : `${min} ${unit}`}</span>
        <span>{format ? format(max) : `${max} ${unit}`}</span>
      </div>
      {preview && (
        <div style={{
          marginTop: 10, padding: '10px 12px', borderRadius: 8,
          background: 'var(--inset)', fontSize: 12.5, color: 'var(--ink-2)',
          fontStyle: 'italic', lineHeight: 1.4,
        }}>
          → {preview}
        </div>
      )}
    </div>
  );
}

function RuleStepper({ label, unit, value, min, max, onChange, preview }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>{label}</span>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4,
          background: 'var(--inset)', borderRadius: 8, padding: 2,
        }}>
          <button onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} style={stepBtn}>−</button>
          <span className="num" style={{
            minWidth: 40, textAlign: 'center', fontSize: 16, fontWeight: 500, color: 'var(--ink)',
          }}>{value}</span>
          <button onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} style={stepBtn}>+</button>
        </div>
      </div>
      {preview && (
        <div style={{
          padding: '10px 12px', borderRadius: 8,
          background: 'var(--inset)', fontSize: 12.5, color: 'var(--ink-2)',
          fontStyle: 'italic', lineHeight: 1.4,
        }}>
          → {preview}
        </div>
      )}
    </div>
  );
}

const stepBtn = {
  width: 30, height: 30, borderRadius: 6, border: 0,
  background: 'var(--card)', color: 'var(--ink-2)',
  fontSize: 16, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

function RuleToggle({ label, value, onChange, on, off }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 16,
      padding: '14px 14px', borderRadius: 10,
      border: '1px solid var(--line)',
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 4, lineHeight: 1.4 }}>
          {value ? on : off}
        </div>
      </div>
      <button onClick={() => onChange(!value)} style={{
        width: 44, height: 24, borderRadius: 999, border: 0,
        background: value ? 'var(--ink)' : 'var(--line-strong)',
        position: 'relative', cursor: 'pointer',
        transition: 'background-color 200ms var(--ease-out)',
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
// AUDIT LOG
// Filterable timeline of system events.
// ─────────────────────────────────────────────────────────────
function AdminAudit() {
  const [actionFilter, setActionFilter] = React.useState('All');
  const [actorFilter, setActorFilter] = React.useState('All');
  const [search, setSearch] = React.useState('');
  const [expanded, setExpanded] = React.useState(new Set([ADMIN_AUDIT[0].id]));

  const actionOptions = ['All', ...Array.from(new Set(ADMIN_AUDIT.map(a => a.action)))];
  const actorOptions = ['All', 'Akira Tanaka', 'Hana Kowalski', 'Saoirse Walsh', 'Scheduler'];

  const filtered = ADMIN_AUDIT.filter(ev => {
    if (actionFilter !== 'All' && ev.action !== actionFilter) return false;
    if (actorFilter !== 'All') {
      const actor = ADMIN_USER_BY_ID(ev.actor);
      if (actor.name !== actorFilter) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const actor = ADMIN_USER_BY_ID(ev.actor);
      return ev.desc.toLowerCase().includes(q) ||
             actor.name.toLowerCase().includes(q) ||
             ev.action.toLowerCase().includes(q);
    }
    return true;
  });

  // Group by date
  const grouped = filtered.reduce((acc, ev) => {
    const date = ev.ts.slice(0, 10);
    (acc[date] = acc[date] || []).push(ev);
    return acc;
  }, {});

  const toggleExpand = (id) => {
    setExpanded(s => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  return (
    <div style={{ padding: '24px 32px 60px' }}>
      {/* Filter bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, flexWrap: 'wrap',
        padding: '14px 16px', background: 'var(--card)',
        border: '1px solid var(--line)', borderRadius: 12,
      }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
            <Ico.search/>
          </span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search events…"
            style={{
              width: '100%', height: 34, padding: '0 12px 0 38px', borderRadius: 8,
              border: '1px solid var(--line)', background: 'var(--surface)',
              color: 'var(--ink)', fontSize: 13, outline: 'none',
            }}
          />
        </div>
        <DropFilter label="Action" value={actionFilter} setValue={setActionFilter}
          options={actionOptions}
          format={(o) => o === 'All' ? 'All' : (AUDIT_ACTION_LABEL[o]?.label || o)}/>
        <DropFilter label="Actor" value={actorFilter} setValue={setActorFilter} options={actorOptions}/>
        <div style={{ flex: 1 }}/>
        <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>
          {filtered.length} of {ADMIN_AUDIT.length} events
        </span>
        <button style={{
          padding: '7px 12px', borderRadius: 8, border: '1px solid var(--line)',
          background: 'var(--card)', color: 'var(--ink-2)',
          fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <Ico.filter/> Export CSV
        </button>
      </div>

      {/* Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {Object.entries(grouped).map(([date, events]) => (
          <div key={date}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10,
              position: 'sticky', top: 0, zIndex: 2,
              background: 'var(--paper)', padding: '6px 0',
            }}>
              <div className="display-i" style={{ fontSize: 18, color: 'var(--ink-2)' }}>
                {dateLabel(date)}
              </div>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }}/>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
                {events.length} event{events.length === 1 ? '' : 's'}
              </span>
            </div>
            <div style={{
              background: 'var(--card)', border: '1px solid var(--line)',
              borderRadius: 12, overflow: 'hidden',
            }}>
              {events.map(ev => (
                <AuditRow
                  key={ev.id} ev={ev}
                  expanded={expanded.has(ev.id)}
                  onToggle={() => toggleExpand(ev.id)}
                />
              ))}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{
            padding: 40, textAlign: 'center', color: 'var(--ink-3)', fontSize: 13,
            background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12,
          }}>
            No events match these filters.
          </div>
        )}
      </div>
    </div>
  );
}

function dateLabel(dateStr) {
  // Format: 2026-05-15
  const today = '2026-05-15';
  const yesterday = '2026-05-14';
  if (dateStr === today) return 'Today · Friday, May 15';
  if (dateStr === yesterday) return 'Yesterday · Thursday, May 14';
  const d = new Date(dateStr);
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

function DropFilter({ label, value, setValue, options, format }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  const fmt = format || ((o) => o);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        height: 34, padding: '0 10px 0 12px', borderRadius: 8,
        border: '1px solid var(--line)', background: 'var(--surface)',
        color: 'var(--ink-2)', fontSize: 12.5, cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
          {label.toUpperCase()}
        </span>
        <span style={{ color: 'var(--ink)', fontWeight: 500 }}>{fmt(value)}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="m2 4 3 3 3-3"/>
        </svg>
      </button>
      {open && (
        <div className="fade-up" style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0,
          minWidth: 180, background: 'var(--surface)',
          border: '1px solid var(--line)', borderRadius: 10,
          boxShadow: '0 12px 32px -8px rgba(0,0,0,.18)',
          zIndex: 30, overflow: 'hidden',
          maxHeight: 240, overflowY: 'auto',
        }}>
          {options.map(o => (
            <button key={o} onClick={() => { setValue(o); setOpen(false); }} style={{
              width: '100%', textAlign: 'left',
              padding: '8px 12px', border: 0,
              background: value === o ? 'var(--inset)' : 'transparent',
              color: 'var(--ink-2)', fontSize: 12.5,
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: value === o ? 'var(--ink)' : 'transparent',
              }}/>
              {fmt(o)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AuditRow({ ev, expanded, onToggle, compact }) {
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

  // Parse *text* into <em> for emphasis
  const parts = ev.desc.split(/\*([^*]+)\*/g);

  return (
    <div style={{
      borderBottom: compact ? '1px solid var(--line)' : '1px solid var(--line)',
    }}>
      <button onClick={onToggle} style={{
        width: '100%', textAlign: 'left',
        display: 'grid', gridTemplateColumns: '36px 1fr auto', gap: 14,
        padding: compact ? '12px 16px' : '14px 18px', alignItems: 'center',
        border: 0, background: 'transparent', cursor: onToggle ? 'pointer' : 'default',
        transition: 'background-color 160ms var(--ease-out)',
      }}
      onMouseEnter={e => { if (onToggle) e.currentTarget.style.background = 'var(--inset)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
        <span style={{
          width: 36, height: 36, borderRadius: 8,
          background: tintBg, color, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon/>
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{
              padding: '2px 7px', borderRadius: 4,
              background: tintBg, color,
              fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.06em', fontWeight: 500,
            }}>
              {meta.label.toUpperCase()}
            </span>
            <span style={{ fontSize: 13, color: 'var(--ink)' }}>
              <strong style={{ fontWeight: 500 }}>{actor.name}</strong>
              {' '}
              {parts.map((p, i) => i % 2 === 1
                ? <em key={i} style={{ fontStyle: 'normal', color: 'var(--ink)', fontWeight: 500 }}>{p}</em>
                : <span key={i} style={{ color: 'var(--ink-2)' }}>{p}</span>)}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
            {ev.ts.slice(11)}
          </span>
          {onToggle && (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--ink-3)" strokeWidth="1.4"
                 style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 180ms var(--ease-out)' }}>
              <path d="m3 5 4 4 4-4"/>
            </svg>
          )}
        </div>
      </button>
      {expanded && onToggle && (
        <div style={{
          padding: '0 18px 16px 68px',
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14,
          background: 'var(--inset)', paddingTop: 14, paddingBottom: 14,
        }}>
          <Meta label="Actor"      value={actor.name} sub={actor.role || ''}/>
          <Meta label="Action"     value={ev.action}/>
          <Meta label="Entity"     value={ev.entity} mono/>
          <Meta label="Timestamp"  value={ev.ts} mono/>
        </div>
      )}
    </div>
  );
}

function Meta({ label, value, sub, mono }) {
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        {label.toUpperCase()}
      </div>
      <div style={{
        fontSize: 12.5, color: 'var(--ink)', marginTop: 4, fontWeight: 500,
        fontFamily: mono ? 'var(--mono)' : 'inherit',
      }}>{value}</div>
      {sub && (
        <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', marginTop: 2 }}>{sub}</div>
      )}
    </div>
  );
}

Object.assign(window, { AdminRules, AdminAudit, AuditRow });
