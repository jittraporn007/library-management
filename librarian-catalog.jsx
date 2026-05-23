// Librarian Catalog — Book Management
// Per system_design.md §3 Book Management: CRUD on books, manage book_copies,
// search/filter, categories. Status enum: Available | Borrowed | Reserved |
// Lost | Damaged | Overdue. Cover upload is mocked as URL.

function CatalogSection() {
  const [books, setBooks] = React.useState(() => BOOKS.map(b => ({ ...b })));
  const [selectedId, setSelectedId] = React.useState(books[0]?.id || null);
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editorMode, setEditorMode] = React.useState('create'); // 'create' | 'edit'
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState('All');
  const [status, setStatus] = React.useState('All');

  const categories = React.useMemo(
    () => ['All', ...Array.from(new Set(books.map(b => b.category)))],
    [books]
  );

  const filtered = books.filter(b => {
    if (category !== 'All' && b.category !== category) return false;
    if (status !== 'All') {
      const s = bookHealth(b);
      if (s !== status) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      return b.title.toLowerCase().includes(q) ||
             b.author.toLowerCase().includes(q) ||
             (b.isbn || '').toLowerCase().includes(q);
    }
    return true;
  });

  const selected = filtered.find(b => b.id === selectedId) || filtered[0];

  // CRUD ops
  const onCreate = () => { setEditorMode('create'); setEditorOpen(true); };
  const onEdit = () => { setEditorMode('edit'); setEditorOpen(true); };
  const onDelete = (id) => {
    if (!confirm('Delete this title and all its copies?')) return;
    setBooks(arr => arr.filter(b => b.id !== id));
  };
  const onSave = (form) => {
    if (editorMode === 'create') {
      const id = 'bx' + String(books.length + 1).padStart(2,'0');
      setBooks(arr => [{ ...form, id, palette: ['#1A1714','#A89F8E','#F6F4EF'], rating: 4.0, pages: form.pages || 280 }, ...arr]);
      setSelectedId(id);
    } else if (selected) {
      setBooks(arr => arr.map(b => b.id === selected.id ? { ...b, ...form } : b));
    }
    setEditorOpen(false);
  };

  return (
    <div style={{ padding: '24px 32px 60px' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
        <div>
          <div className="eyebrow">Library catalog</div>
          <h1 className="display" style={{ fontSize: 32, margin: '4px 0 0' }}>
            Books <span style={{ color: 'var(--ink-3)', fontSize: 18, fontWeight: 500 }}>· {books.length}</span>
          </h1>
        </div>
        <div style={{ flex: 1 }}/>
        <button onClick={onCreate} style={primaryBtnStyle}>
          <Ico.plus/> New title
        </button>
      </div>

      {/* Stat strip */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 22,
      }}>
        <CatStat label="Titles"     value={books.length}/>
        <CatStat label="Copies"     value={books.reduce((s,b)=>s+b.copies,0)}/>
        <CatStat label="Available"  value={books.reduce((s,b)=>s+b.available,0)} tone="moss"/>
        <CatStat label="Borrowed"   value={books.reduce((s,b)=>s+(b.copies-b.available),0)} tone="amber"/>
        <CatStat label="Categories" value={categories.length - 1}/>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', gap: 10, alignItems: 'center',
        padding: '12px 14px', marginBottom: 14,
        background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12,
      }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }}>
            <Ico.search/>
          </span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Title, author, or ISBN"
            style={{
              width: '100%', height: 36, padding: '0 14px 0 40px', borderRadius: 8,
              border: '1px solid var(--line)', background: 'var(--surface)',
              color: 'var(--ink)', fontSize: 13.5, outline: 'none',
            }}
          />
        </div>
        <CatFilter label="Category" value={category} onChange={setCategory} options={categories}/>
        <CatFilter label="Status" value={status} onChange={setStatus}
          options={['All','Available','Borrowed','Reserved','Lost','Damaged']}/>
        <div style={{ flex: 1 }}/>
        <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>
          {filtered.length} of {books.length}
        </span>
      </div>

      {/* Master + detail */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16, minHeight: 0 }}>
        {/* Master table */}
        <div style={{
          background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12,
          overflow: 'hidden',
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '46px 1.5fr 0.9fr 0.6fr 90px 70px 60px',
            gap: 14, padding: '10px 18px',
            background: 'var(--inset)', borderBottom: '1px solid var(--line)',
            fontSize: 11, color: 'var(--ink-3)', letterSpacing: '0.06em',
            textTransform: 'uppercase', fontWeight: 600,
          }}>
            <span/>
            <span>Title</span>
            <span>Author</span>
            <span>Category</span>
            <span>Status</span>
            <span style={{ textAlign: 'right' }}>Copies</span>
            <span/>
          </div>

          <div style={{ maxHeight: 520, overflowY: 'auto' }}>
            {filtered.length === 0 ? (
              <div style={{
                padding: '48px 24px', textAlign: 'center', color: 'var(--ink-3)',
                fontSize: 14,
              }}>
                No titles match your filters.
              </div>
            ) : (
              filtered.map((b, i) => {
                const health = bookHealth(b);
                const active = selected && b.id === selected.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => setSelectedId(b.id)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '46px 1.5fr 0.9fr 0.6fr 90px 70px 60px',
                      gap: 14, padding: '12px 18px', width: '100%',
                      background: active ? 'var(--inset)' : 'transparent',
                      border: 0, borderTop: i ? '1px solid var(--line)' : 0,
                      cursor: 'pointer', textAlign: 'left', alignItems: 'center',
                      color: 'inherit',
                      transition: 'background-color 160ms var(--ease-out)',
                    }}
                  >
                    <Cover book={b} w={32} h={46}/>
                    <div style={{ minWidth: 0 }}>
                      <div style={{
                        fontSize: 13.5, fontWeight: 500, color: 'var(--ink)',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      }}>{b.title}</div>
                      <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>
                        {b.isbn}
                      </div>
                    </div>
                    <div style={{
                      fontSize: 13, color: 'var(--ink-2)',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>{b.author}</div>
                    <div style={{
                      fontSize: 12, color: 'var(--ink-3)',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>{b.category}</div>
                    <StatusPill status={health}/>
                    <div className="mono" style={{
                      fontSize: 13, color: 'var(--ink)', textAlign: 'right',
                    }}>{b.available}<span style={{ color: 'var(--ink-3)' }}>/{b.copies}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Ico.arrow style={{ color: 'var(--ink-3)' }}/>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Detail */}
        {selected && (
          <BookDetailPanel
            book={selected}
            onEdit={onEdit}
            onDelete={() => onDelete(selected.id)}
            onUpdateCopies={(updatedCopies) => {
              setBooks(arr => arr.map(b => b.id === selected.id
                ? { ...b, copies: updatedCopies.length, available: updatedCopies.filter(c => c.status === 'Available').length, _copies: updatedCopies }
                : b));
            }}
          />
        )}
      </div>

      {/* Editor modal */}
      <BookEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        mode={editorMode}
        book={editorMode === 'edit' ? selected : null}
        categories={categories.filter(c => c !== 'All')}
        onSave={onSave}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Book detail panel (right column)
// ─────────────────────────────────────────────────────────────
function BookDetailPanel({ book, onEdit, onDelete, onUpdateCopies }) {
  const initialCopies = React.useMemo(() => {
    if (book._copies) return book._copies;
    return Array.from({ length: book.copies }).map((_, i) => {
      const isAvail = i < book.available;
      return {
        id: `${book.id}-c${i+1}`,
        barcode: `${book.isbn?.replace(/[-\s]/g,'').slice(-6) || '000000'}-${String(i+1).padStart(2,'0')}`,
        status: isAvail ? 'Available' : (i < book.available + 1 ? 'Borrowed' : 'Borrowed'),
        location: ['A-12','B-04','C-21','D-08','E-15'][i % 5],
      };
    });
  }, [book.id, book.copies, book.available, book._copies]);

  const [copies, setCopies] = React.useState(initialCopies);
  React.useEffect(() => { setCopies(initialCopies); }, [book.id]);

  const addCopy = (count = 1) => {
    // Adding copies creates new physical book items — existing borrowed/reserved
    // copies are never touched. (Per book-copy rules §3.)
    const next = [...copies];
    for (let i = 0; i < count; i++) {
      const idx = next.length + 1;
      next.push({
        id: `${book.id}-c${idx}`,
        barcode: `${book.isbn?.replace(/[-\s]/g,'').slice(-6) || '000000'}-${String(idx).padStart(2,'0')}`,
        status: 'Available',
        location: 'A-12',
      });
    }
    setCopies(next);
    onUpdateCopies(next);
  };
  const removeCopy = (id) => {
    // Borrowed / Reserved copies cannot be deleted directly — a return or
    // hold cancellation must release them first.
    const target = copies.find(c => c.id === id);
    if (!target) return;
    if (target.status === 'Borrowed' || target.status === 'Reserved') return;
    const next = copies.filter(c => c.id !== id);
    setCopies(next);
    onUpdateCopies(next);
  };
  const changeStatus = (id, status) => {
    // Librarian can only set lifecycle states (Lost / Damaged / Maintenance)
    // and restore Available. Borrowed and Reserved are set by the borrow
    // and reservation flows respectively.
    const target = copies.find(c => c.id === id);
    if (!target) return;
    if (target.status === 'Borrowed' || target.status === 'Reserved') return;
    const next = copies.map(c => c.id === id ? { ...c, status } : c);
    setCopies(next);
    onUpdateCopies(next);
  };

  return (
    <aside style={{
      background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12,
      padding: 18, display: 'flex', flexDirection: 'column', gap: 16,
      alignSelf: 'flex-start', position: 'sticky', top: 24,
    }}>
      {/* Hero */}
      <div style={{ display: 'flex', gap: 14 }}>
        <Cover book={book} w={84} h={126}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="eyebrow">{book.category} · {book.year}</div>
          <div style={{
            fontFamily: 'var(--display)', fontSize: 18, fontWeight: 600,
            color: 'var(--ink)', marginTop: 4, lineHeight: 1.2,
            letterSpacing: '-0.015em',
          }}>{book.title}</div>
          <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 4 }}>
            {book.author}
          </div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 6 }}>
            ISBN {book.isbn}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={onEdit} style={{ ...secondaryBtnStyle, flex: 1 }}>
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
            <path d="M14 3l3 3-9 9H5v-3l9-9zM12 5l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Edit
        </button>
        <button onClick={onDelete} style={{
          ...secondaryBtnStyle,
          color: 'var(--stamp)', borderColor: 'var(--stamp-tint)',
        }}>
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
            <path d="M5 6h10M8 6V4h4v2m-7 0v10a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Copies section */}
      <div>
        <div style={{
          display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
          marginBottom: 10,
        }}>
          <div className="eyebrow">Physical copies · {copies.length}</div>
          <AddCopiesControl onAdd={addCopy}/>
        </div>

        <div style={{
          background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8,
          overflow: 'hidden',
        }}>
          {copies.map((c, i) => (
            <div key={c.id} style={{
              padding: '10px 12px',
              borderTop: i ? '1px solid var(--line)' : 0,
              display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 10,
              alignItems: 'center',
            }}>
              <div style={{ minWidth: 0 }}>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink)', fontWeight: 500 }}>
                  {c.barcode}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-3)', marginTop: 2 }}>
                  Shelf {c.location}
                </div>
              </div>
              <CopyStatusSelect value={c.status} onChange={s => changeStatus(c.id, s)}/>
              <button onClick={() => removeCopy(c.id)} title="Remove copy" style={{
                width: 26, height: 26, borderRadius: 6, border: 0,
                background: 'transparent', color: 'var(--ink-3)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Ico.close/>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reservation queue (if exists) */}
      {(() => {
        const q = QUEUES.find(q => q.bookId === book.id);
        if (!q || q.queue.length === 0) return null;
        return (
          <div>
            <div className="eyebrow" style={{ marginBottom: 8 }}>
              Reservation queue · {q.queue.length}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {q.queue.map((qm, i) => {
                const m = MemberOf(qm.memberId);
                return (
                  <div key={i} style={{
                    display: 'grid', gridTemplateColumns: '24px 1fr auto', gap: 10,
                    alignItems: 'center',
                    padding: '8px 10px', borderRadius: 8,
                    background: qm.status === 'ReadyForPickup' ? 'var(--moss-tint)' : 'var(--inset)',
                  }}>
                    <span className="mono" style={{
                      fontSize: 11, color: qm.status === 'ReadyForPickup' ? 'var(--moss)' : 'var(--ink-3)',
                      fontWeight: 600,
                    }}>#{i+1}</span>
                    <div style={{ fontSize: 12.5, color: 'var(--ink)' }}>{m?.name || qm.memberId}</div>
                    {qm.status === 'ReadyForPickup' && (
                      <span style={{ fontSize: 10.5, color: 'var(--moss)', fontWeight: 600 }}>READY</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────
// Copy status select — inline pill dropdown
// ─────────────────────────────────────────────────────────────
// ────────────────────────────────────────────────────────────
// Add-copies stepper — inventory-style "create N new physical copies".
// Per rules: adding copies always creates new items; never updates existing.
// ────────────────────────────────────────────────────────────
function AddCopiesControl({ onAdd }) {
  const [n, setN] = React.useState(1);
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: 'var(--inset)', borderRadius: 7, padding: 2,
      border: '1px solid var(--line)',
    }}>
      <button onClick={() => setN(v => Math.max(1, v - 1))} disabled={n <= 1} style={addStepBtn}>−</button>
      <span className="num" style={{
        minWidth: 20, textAlign: 'center', fontSize: 12.5, fontWeight: 600, color: 'var(--ink)',
      }}>{n}</span>
      <button onClick={() => setN(v => Math.min(20, v + 1))} disabled={n >= 20} style={addStepBtn}>+</button>
      <button onClick={() => { onAdd(n); setN(1); }} style={{
        height: 24, padding: '0 10px', borderRadius: 5, border: 0,
        background: 'var(--ink)', color: 'var(--paper)',
        fontSize: 11.5, fontWeight: 600, cursor: 'pointer',
        display: 'inline-flex', alignItems: 'center', gap: 4,
        marginLeft: 2,
      }}>
        <Ico.plus/> Add {n} {n === 1 ? 'copy' : 'copies'}
      </button>
    </div>
  );
}
const addStepBtn = {
  width: 22, height: 22, borderRadius: 5, border: 0,
  background: 'var(--card)', color: 'var(--ink-2)',
  fontSize: 13, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

// ────────────────────────────────────────────────────────────
// Copy status select — inline pill dropdown
// Borrowed / Reserved are driven by transactions and not editable directly.
// Lifecycle states (Available / Lost / Damaged / Maintenance) can be set
// manually for inventory bookkeeping.
// ────────────────────────────────────────────────────────────
function CopyStatusSelect({ value, onChange }) {
  const SETTABLE = ['Available', 'Lost', 'Damaged', 'Maintenance'];
  const locked = value === 'Borrowed' || value === 'Reserved';
  const tone = statusTone(value);

  if (locked) {
    return (
      <span
        title={value === 'Borrowed'
          ? 'In a member’s hands — status will clear when the book is returned.'
          : 'Held for a member — status will clear on pickup or hold cancellation.'}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '4px 10px', borderRadius: 6,
          background: tone.bg, color: tone.fg,
          border: '1px solid ' + tone.border,
          fontSize: 11, fontWeight: 600, fontFamily: 'inherit',
          letterSpacing: '0.02em', cursor: 'help',
        }}
      >
        <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5.2" width="6" height="4.5" rx="1"/>
          <path d="M4 5.2V3.7a2 2 0 0 1 4 0v1.5"/>
        </svg>
        {value}
      </span>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          appearance: 'none', WebkitAppearance: 'none',
          height: 26, padding: '0 22px 0 8px', borderRadius: 6,
          background: tone.bg, color: tone.fg,
          border: '1px solid ' + tone.border,
          fontSize: 11, fontWeight: 600, cursor: 'pointer',
          fontFamily: 'inherit', outline: 'none',
          letterSpacing: '0.02em',
        }}
      >
        {SETTABLE.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" style={{
        position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)',
        pointerEvents: 'none', color: tone.fg, opacity: 0.7,
      }}>
        <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

function statusTone(s) {
  const map = {
    Available:   { bg: 'var(--moss-tint)',  fg: 'var(--moss)',  border: 'transparent' },
    Borrowed:    { bg: 'var(--amber-tint)', fg: 'var(--amber)', border: 'transparent' },
    Reserved:    { bg: 'var(--plum-tint)',  fg: 'var(--plum)',  border: 'transparent' },
    Lost:        { bg: 'var(--stamp-tint)', fg: 'var(--stamp)', border: 'transparent' },
    Damaged:     { bg: 'var(--stamp-tint)', fg: 'var(--stamp)', border: 'transparent' },
    Maintenance: { bg: 'var(--inset)',      fg: 'var(--ink-2)', border: 'var(--line)' },
    Overdue:     { bg: 'var(--stamp-tint)', fg: 'var(--stamp)', border: 'transparent' },
  };
  return map[s] || map.Available;
}

function StatusPill({ status }) {
  const t = statusTone(status);
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 8px', borderRadius: 999,
      background: t.bg, color: t.fg,
      fontSize: 11, fontWeight: 600,
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: t.fg }}/>
      {status}
    </span>
  );
}

function bookHealth(b) {
  if (b._copies) {
    if (b._copies.some(c => c.status === 'Lost')) return 'Lost';
    if (b._copies.some(c => c.status === 'Damaged')) return 'Damaged';
  }
  if (b.available > 0) return 'Available';
  if ((QUEUES.find(q => q.bookId === b.id)?.queue.length || 0) > 0) return 'Reserved';
  return 'Borrowed';
}

// ─────────────────────────────────────────────────────────────
// Editor modal — create or edit book
// ─────────────────────────────────────────────────────────────
function BookEditor({ open, onClose, mode, book, categories, onSave }) {
  const [form, setForm] = React.useState({
    title: '', author: '', isbn: '', category: categories[0] || 'Fiction',
    year: 2026, pages: 280, summary: '',
  });
  React.useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && book) {
      setForm({
        title: book.title, author: book.author, isbn: book.isbn,
        category: book.category, year: book.year,
        pages: book.pages, summary: book.summary,
      });
    } else {
      setForm({
        title: '', author: '', isbn: '', category: categories[0] || 'Fiction',
        year: 2026, pages: 280, summary: '',
      });
    }
  }, [open, mode, book?.id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const canSave = form.title && form.author;

  // Backdrop + transition
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    let t;
    if (open) {
      setMounted(true);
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

  if (!mounted) return null;

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0, zIndex: 60,
          background: shown ? 'rgba(15,14,12,.42)' : 'transparent',
          backdropFilter: shown ? 'blur(6px)' : 'blur(0)',
          WebkitBackdropFilter: shown ? 'blur(6px)' : 'blur(0)',
          transition: 'background-color 240ms var(--ease-out), backdrop-filter 240ms var(--ease-out)',
        }}
      />
      <div style={{
        position: 'absolute', inset: 0, zIndex: 61,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24, pointerEvents: 'none',
      }}>
        <div style={{
          width: 560, maxWidth: '100%', maxHeight: '90%',
          background: 'var(--surface)', border: '1px solid var(--line)',
          borderRadius: 16, boxShadow: '0 24px 60px -20px rgba(0,0,0,.30)',
          display: 'flex', flexDirection: 'column',
          pointerEvents: 'auto',
          transform: shown ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
          opacity: shown ? 1 : 0,
          transition: 'opacity 240ms var(--ease-out), transform 240ms var(--ease-out)',
        }}>
          <header style={{
            padding: '18px 22px', borderBottom: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ flex: 1 }}>
              <div className="eyebrow" style={{ color: 'var(--ink-3)' }}>
                {mode === 'create' ? 'Add to catalog' : 'Edit title'}
              </div>
              <div style={{
                fontFamily: 'var(--display)', fontSize: 22, fontWeight: 600,
                color: 'var(--ink)', marginTop: 2, letterSpacing: '-0.02em',
              }}>
                {mode === 'create' ? 'New book' : form.title || 'Edit book'}
              </div>
            </div>
            <button onClick={onClose} style={{
              width: 34, height: 34, borderRadius: 8, border: 0,
              background: 'transparent', color: 'var(--ink-3)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}><Ico.close/></button>
          </header>

          <div style={{ padding: 22, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <FormField label="Title">
              <input value={form.title} onChange={e => set('title', e.target.value)}
                placeholder="Clean Architecture" style={editorInput}/>
            </FormField>
            <FormField label="Author">
              <input value={form.author} onChange={e => set('author', e.target.value)}
                placeholder="Robert C. Martin" style={editorInput}/>
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12 }}>
              <FormField label="ISBN">
                <input value={form.isbn} onChange={e => set('isbn', e.target.value)}
                  placeholder="978-0134494166" style={editorInput}/>
              </FormField>
              <FormField label="Published year">
                <input type="number" value={form.year} onChange={e => set('year', +e.target.value)}
                  style={editorInput}/>
              </FormField>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="Category">
                <select value={form.category} onChange={e => set('category', e.target.value)}
                  style={editorInput}>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </FormField>
              <FormField label="Pages">
                <input type="number" min={1} value={form.pages}
                  onChange={e => set('pages', Math.max(1, +e.target.value))}
                  style={editorInput}/>
              </FormField>
            </div>

            {/* Catalog editor doesn't seed physical copies — those are managed
                individually from the detail panel (per book-copy rules). */}
            <div style={{
              padding: '12px 14px', borderRadius: 8,
              background: 'var(--inset)', display: 'flex', gap: 10, alignItems: 'flex-start',
            }}>
              <span style={{ color: 'var(--ink-3)', flexShrink: 0, marginTop: 1 }}><Ico.book/></span>
              <div style={{ fontSize: 12, color: 'var(--ink-2)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--ink)' }}>Catalog entry only.</strong>{' '}
                {mode === 'create'
                  ? <>After saving, add physical copies from the detail panel — each becomes a separate barcoded item.</>
                  : <>Editing the catalog (title, author, category, etc.) doesn't touch active borrow records. Copies are managed separately.</>}
              </div>
            </div>
            <FormField label="Summary">
              <textarea value={form.summary} onChange={e => set('summary', e.target.value)}
                placeholder="Short description for the catalog"
                rows={4} style={{ ...editorInput, height: 'auto', padding: 12, fontFamily: 'inherit', lineHeight: 1.5 }}/>
            </FormField>
            <FormField label="Cover image">
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 14px',
                border: '1px dashed var(--line-strong)', borderRadius: 8,
                background: 'var(--inset)', cursor: 'pointer',
                color: 'var(--ink-2)', fontSize: 13,
              }}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect x="3" y="4" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M3 13l4-4 4 4 3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <circle cx="7" cy="8" r="1" fill="currentColor"/>
                </svg>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, color: 'var(--ink)' }}>Drop a file or click to upload</div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>
                    JPG, PNG · max 2 MB · 3:4 ratio
                  </div>
                </div>
              </div>
            </FormField>
          </div>

          <footer style={{
            padding: '14px 22px', borderTop: '1px solid var(--line)',
            display: 'flex', gap: 10, justifyContent: 'flex-end',
          }}>
            <button onClick={onClose} style={secondaryBtnStyle}>Cancel</button>
            <button onClick={() => canSave && onSave(form)} disabled={!canSave}
              style={{ ...primaryBtnStyle, opacity: canSave ? 1 : 0.5, cursor: canSave ? 'pointer' : 'not-allowed' }}>
              {mode === 'create' ? 'Create title' : 'Save changes'}
            </button>
          </footer>
        </div>
      </div>
    </>
  );
}

function FormField({ label, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 12.5, color: 'var(--ink-2)', fontWeight: 500 }}>{label}</span>
      {children}
    </label>
  );
}

const editorInput = {
  height: 40, padding: '0 12px', borderRadius: 8,
  border: '1px solid var(--line-strong)', background: 'var(--surface)',
  color: 'var(--ink)', fontSize: 13.5, outline: 'none',
  fontFamily: 'inherit',
};

// ─────────────────────────────────────────────────────────────
// Small UI bits
// ─────────────────────────────────────────────────────────────
function CatStat({ label, value, tone }) {
  const fg = tone === 'moss' ? 'var(--moss)'
           : tone === 'amber' ? 'var(--amber)'
           : 'var(--ink)';
  return (
    <div style={{
      padding: '14px 16px', borderRadius: 12,
      background: 'var(--card)', border: '1px solid var(--line)',
    }}>
      <div className="eyebrow">{label}</div>
      <div className="display num" style={{ fontSize: 28, color: fg, marginTop: 4 }}>{value}</div>
    </div>
  );
}

function CatFilter({ label, value, onChange, options }) {
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>{label}</span>
      <div style={{ position: 'relative' }}>
        <select value={value} onChange={e => onChange(e.target.value)} style={{
          appearance: 'none', WebkitAppearance: 'none',
          height: 32, padding: '0 28px 0 12px', borderRadius: 8,
          border: '1px solid var(--line-strong)', background: 'var(--surface)',
          color: 'var(--ink)', fontSize: 13, fontWeight: 500,
          fontFamily: 'inherit', outline: 'none', cursor: 'pointer',
        }}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" style={{
          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
          pointerEvents: 'none', color: 'var(--ink-3)',
        }}>
          <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </label>
  );
}

const primaryBtnStyle = {
  height: 38, padding: '0 14px', borderRadius: 8, border: 0,
  background: 'var(--ink)', color: 'var(--paper)',
  fontSize: 13.5, fontWeight: 500, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', gap: 6,
  transition: 'background-color 180ms var(--ease-out)',
};
const secondaryBtnStyle = {
  height: 36, padding: '0 14px', borderRadius: 8,
  background: 'var(--surface)', color: 'var(--ink-2)',
  border: '1px solid var(--line-strong)',
  fontSize: 13, fontWeight: 500, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  transition: 'background-color 180ms var(--ease-out), border-color 180ms var(--ease-out)',
};

Object.assign(window, { CatalogSection });
