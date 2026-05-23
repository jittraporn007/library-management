// Member Auth — minimal, clean, single-column centered.
// One form, generous whitespace, hairline dividers, no feature panel.

function MemberAuth({ width = 1440, height = 980 }) {
  const [mode, setMode] = React.useState('signin'); // 'signin' | 'register'
  const [form, setForm] = React.useState({
    email: '', password: '', confirm: '', name: '', remember: true,
  });
  const [touched, setTouched] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [showPwd, setShowPwd] = React.useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const touch = (k) => setTouched(t => ({ ...t, [k]: true }));

  const errors = {};
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email';
  if (form.password && form.password.length < 8) errors.password = 'At least 8 characters';
  if (mode === 'register') {
    if (form.name === '' && touched.name) errors.name = 'Tell us your name';
    if (form.confirm && form.confirm !== form.password) errors.confirm = "Passwords don't match";
  }

  const requiredFilled = mode === 'signin'
    ? form.email && form.password
    : form.email && form.password && form.confirm && form.name;
  const canSubmit = requiredFilled && Object.keys(errors).length === 0 && !submitting;

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true, confirm: true, name: true });
    if (!canSubmit) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 1100);
  };

  const switchMode = (m) => {
    if (m === mode) return;
    setMode(m);
    setSubmitted(false);
    setTouched({});
  };

  return (
    <div className="athenaeum" style={{
      width, height, background: 'var(--surface)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* ── Top rail ─────────────────────────────────────────── */}
      <header style={{
        padding: '32px 56px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--line)',
      }}>
        <div className="wordmark" style={{ fontSize: 22, color: 'var(--ink)' }}>
          Athenæum
        </div>
        <div style={{
          fontSize: 14, color: 'var(--ink-3)',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>Need help?</span>
          <a href="#" style={{ color: 'var(--ink)', textDecoration: 'none', fontWeight: 500 }}>
            Visit a librarian →
          </a>
        </div>
      </header>

      {/* ── Form column ─────────────────────────────────────── */}
      <main style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <AnimatedView viewKey={submitted ? 'done:' + mode : mode} duration={200}>
            {submitted ? (
              <SuccessCard mode={mode} email={form.email} name={form.name}/>
            ) : (
              <form onSubmit={handleSubmit} style={{
                display: 'flex', flexDirection: 'column', gap: 28,
              }}>
                {/* Title block */}
                <div>
                  <h1 style={{
                    margin: 0,
                    fontFamily: 'var(--sans)',
                    fontWeight: 600,
                    fontSize: 34,
                    lineHeight: 1.1,
                    letterSpacing: '-0.025em',
                    color: 'var(--ink)',
                  }}>
                    {mode === 'signin' ? 'Sign in' : 'Create account'}
                  </h1>
                  <p style={{
                    margin: '12px 0 0',
                    color: 'var(--ink-3)', fontSize: 15, lineHeight: 1.5,
                  }}>
                    {mode === 'signin'
                      ? 'Welcome back. Sign in to manage your borrows and reservations.'
                      : 'Free for members of the library. Borrow up to 8 titles at a time.'}
                  </p>
                </div>

                {/* Fields */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {mode === 'register' && (
                    <AuthField
                      label="Full name" type="text" value={form.name}
                      placeholder="Jane Forrester"
                      onChange={(v) => set('name', v)}
                      onBlur={() => touch('name')}
                      error={touched.name && errors.name}
                    />
                  )}

                  <AuthField
                    label="Email" type="email" value={form.email}
                    placeholder="you@library.org"
                    onChange={(v) => set('email', v)}
                    onBlur={() => touch('email')}
                    error={touched.email && errors.email}
                  />

                  <AuthField
                    label="Password"
                    labelTrailing={mode === 'signin' && (
                      <a href="#" style={{
                        fontSize: 13, color: 'var(--ink-2)', textDecoration: 'none',
                      }}>Forgot?</a>
                    )}
                    type={showPwd ? 'text' : 'password'} value={form.password}
                    placeholder={mode === 'register' ? '8+ characters' : 'Your password'}
                    onChange={(v) => set('password', v)}
                    onBlur={() => touch('password')}
                    error={touched.password && errors.password}
                    hint={mode === 'register' && !errors.password && form.password
                      ? <PasswordStrength value={form.password}/>
                      : null}
                    trailing={
                      <button type="button" onClick={() => setShowPwd(s => !s)} style={pwdToggleStyle}>
                        {showPwd ? 'Hide' : 'Show'}
                      </button>
                    }
                  />

                  {mode === 'register' && (
                    <AuthField
                      label="Confirm password" type={showPwd ? 'text' : 'password'} value={form.confirm}
                      placeholder="Repeat password"
                      onChange={(v) => set('confirm', v)}
                      onBlur={() => touch('confirm')}
                      error={touched.confirm && errors.confirm}
                    />
                  )}
                </div>

                {/* Remember */}
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  fontSize: 14, color: 'var(--ink-2)', cursor: 'pointer', userSelect: 'none',
                  marginTop: -10,
                }}>
                  <Checkbox checked={form.remember} onChange={(v) => set('remember', v)}/>
                  {mode === 'signin'
                    ? 'Keep me signed in'
                    : <>I agree to the <a href="#" style={{ color: 'var(--ink)', textDecoration: 'underline', textUnderlineOffset: 3 }}>library terms</a></>}
                </label>

                {/* Primary submit */}
                <button type="submit" disabled={!canSubmit} style={{
                  height: 48, borderRadius: 10, border: 0,
                  background: canSubmit ? 'var(--ink)' : 'var(--inset)',
                  color: canSubmit ? 'var(--paper)' : 'var(--ink-4)',
                  fontSize: 15, fontWeight: 500,
                  cursor: canSubmit ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                  transition: 'background-color 200ms var(--ease-out), color 200ms var(--ease-out)',
                }}>
                  {submitting ? (
                    <><Spinner/> <span>{mode === 'signin' ? 'Signing in…' : 'Creating account…'}</span></>
                  ) : (
                    <span>{mode === 'signin' ? 'Sign in' : 'Create account'}</span>
                  )}
                </button>

                {/* Alt path */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  fontSize: 12, color: 'var(--ink-4)', letterSpacing: '0.10em',
                }}>
                  <span style={{ flex: 1, height: 1, background: 'var(--line)' }}/>
                  OR
                  <span style={{ flex: 1, height: 1, background: 'var(--line)' }}/>
                </div>

                <button type="button" style={{
                  height: 48, borderRadius: 10,
                  border: '1px solid var(--line-strong)',
                  background: 'var(--surface)', color: 'var(--ink)',
                  fontSize: 14.5, fontWeight: 500, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                  transition: 'background-color 200ms var(--ease-out), border-color 200ms var(--ease-out)',
                }}>
                  <Ico.scan/>
                  <span>Continue with library card</span>
                </button>

                {/* Switch mode */}
                <div style={{
                  textAlign: 'center', marginTop: 4,
                  fontSize: 14, color: 'var(--ink-3)',
                }}>
                  {mode === 'signin' ? (
                    <>Don't have an account?{' '}
                      <button type="button" onClick={() => switchMode('register')}
                        style={inlineLinkStyle}>Create one</button>
                    </>
                  ) : (
                    <>Already a member?{' '}
                      <button type="button" onClick={() => switchMode('signin')}
                        style={inlineLinkStyle}>Sign in</button>
                    </>
                  )}
                </div>
              </form>
            )}
          </AnimatedView>
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer style={{
        padding: '20px 56px 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        color: 'var(--ink-3)', fontSize: 13,
        borderTop: '1px solid var(--line)',
      }}>
        <span>© Athenæum Library · est. 1879</span>
        <div style={{ display: 'flex', gap: 22 }}>
          <a href="#" style={footerLink}>Privacy</a>
          <a href="#" style={footerLink}>Terms</a>
          <a href="#" style={footerLink}>Accessibility</a>
        </div>
      </footer>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Field
// ─────────────────────────────────────────────────────────────
function AuthField({ label, labelTrailing, type, value, placeholder, onChange, onBlur, error, hint, trailing }) {
  const [focused, setFocused] = React.useState(false);
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{
        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
      }}>
        <span style={{
          fontSize: 13.5, color: 'var(--ink-2)', fontWeight: 500,
        }}>
          {label}
        </span>
        {labelTrailing}
      </div>
      <div style={{
        position: 'relative',
        height: 46,
        background: 'var(--surface)',
        borderRadius: 10,
        border: '1px solid ' + (
          error ? 'var(--stamp)' :
          focused ? 'var(--ink)' :
          'var(--line-strong)'
        ),
        display: 'flex', alignItems: 'center',
        transition: 'border-color 180ms var(--ease-out)',
      }}>
        <input
          type={type} value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); onBlur && onBlur(); }}
          placeholder={placeholder}
          style={{
            flex: 1, height: '100%', padding: '0 14px',
            background: 'transparent', border: 0, outline: 'none',
            color: 'var(--ink)', fontFamily: 'inherit', fontSize: 15,
            fontWeight: 400,
          }}
        />
        {trailing}
      </div>
      {(error || hint) && (
        <div style={{ fontSize: 12.5, lineHeight: 1.4, marginTop: 2 }}>
          {error ? (
            <span style={{ color: 'var(--stamp)', animation: 'fadeIn 200ms ease both' }}>
              {error}
            </span>
          ) : (
            <span style={{ color: 'var(--ink-3)' }}>{hint}</span>
          )}
        </div>
      )}
    </label>
  );
}

// ─────────────────────────────────────────────────────────────
// Password strength meter — minimal bars
// ─────────────────────────────────────────────────────────────
function PasswordStrength({ value }) {
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['var(--stamp)', 'var(--amber)', 'var(--amber)', 'var(--moss)', 'var(--moss)'];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <span style={{ display: 'inline-flex', gap: 3 }}>
        {[0,1,2,3].map(i => (
          <span key={i} style={{
            width: 22, height: 3, borderRadius: 2,
            background: i < score ? colors[score] : 'var(--inset)',
            transition: 'background-color 280ms var(--ease-out)',
          }}/>
        ))}
      </span>
      <span style={{ color: 'var(--ink-3)', fontSize: 12.5 }}>{labels[score]}</span>
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// Checkbox
// ─────────────────────────────────────────────────────────────
function Checkbox({ checked, onChange }) {
  return (
    <span
      role="checkbox" tabIndex={0} aria-checked={checked}
      onClick={() => onChange(!checked)}
      onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); onChange(!checked); } }}
      style={{
        width: 16, height: 16, borderRadius: 4,
        background: checked ? 'var(--ink)' : 'transparent',
        border: '1.5px solid ' + (checked ? 'var(--ink)' : 'var(--line-strong)'),
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background-color 180ms var(--ease-out), border-color 180ms var(--ease-out)',
        flexShrink: 0, cursor: 'pointer',
      }}>
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" style={{
        opacity: checked ? 1 : 0,
        transform: checked ? 'scale(1)' : 'scale(0.6)',
        transition: 'opacity 160ms var(--ease-out), transform 160ms var(--ease-out)',
      }}>
        <path d="M2.5 6.5L5 9l4.5-5.5" stroke="var(--paper)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// Spinner
// ─────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity="0.25"/>
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────
// Success card — clean confirmation
// ─────────────────────────────────────────────────────────────
function SuccessCard({ mode, email, name }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 18,
      animation: 'fadeUp 320ms var(--ease-out) both',
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        background: 'var(--ink)', color: 'var(--paper)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'pillIn 320ms var(--ease-out) both',
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <h1 style={{
        margin: 0,
        fontFamily: 'var(--sans)', fontWeight: 600,
        fontSize: 30, lineHeight: 1.1, letterSpacing: '-0.025em',
        color: 'var(--ink)',
      }}>
        {mode === 'signin' ? 'Welcome back.' : "You're in."}
      </h1>
      <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 15.5, lineHeight: 1.55 }}>
        {mode === 'signin'
          ? `Signed in as ${email || 'you@library.org'}. Taking you to the catalog.`
          : `We've reserved a member number for ${name || 'you'}. Look for a welcome packet at ${email || 'your email'}.`}
      </p>
      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <button type="button" style={primaryButtonStyle}>
          Browse the catalog →
        </button>
        <button type="button" style={ghostButtonStyle}>
          My shelf
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────
const pwdToggleStyle = {
  height: 32, padding: '0 12px', marginRight: 6,
  border: 0, background: 'transparent', color: 'var(--ink-3)',
  fontSize: 12.5, fontWeight: 500, cursor: 'pointer', borderRadius: 6,
};
const footerLink = {
  color: 'var(--ink-3)', textDecoration: 'none',
};
const inlineLinkStyle = {
  background: 0, border: 0, padding: 0, cursor: 'pointer',
  font: 'inherit', color: 'var(--ink)', fontWeight: 500,
  textDecoration: 'underline', textUnderlineOffset: 3,
};
const primaryButtonStyle = {
  height: 44, padding: '0 18px', borderRadius: 8, border: 0,
  background: 'var(--ink)', color: 'var(--paper)',
  fontSize: 14, fontWeight: 500, cursor: 'pointer',
};
const ghostButtonStyle = {
  height: 44, padding: '0 18px', borderRadius: 8,
  background: 'transparent', color: 'var(--ink)',
  border: '1px solid var(--line-strong)',
  fontSize: 14, fontWeight: 500, cursor: 'pointer',
};

// Inject spinner keyframes once
if (typeof document !== 'undefined' && !document.getElementById('__auth-keyframes')) {
  const s = document.createElement('style');
  s.id = '__auth-keyframes';
  s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
}

// ─────────────────────────────────────────────────────────────
// Mobile — same minimal language
// ─────────────────────────────────────────────────────────────
function MobileMemberAuth() {
  const [mode, setMode] = React.useState('signin');
  const [form, setForm] = React.useState({ email: '', password: '', name: '', confirm: '', remember: true });
  const [touched, setTouched] = React.useState({});
  const [showPwd, setShowPwd] = React.useState(false);
  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));
  const touch = (k) => setTouched(t => ({ ...t, [k]: true }));

  const errors = {};
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email';
  if (form.password && form.password.length < 8) errors.password = 'At least 8 characters';
  if (mode === 'register' && form.confirm && form.confirm !== form.password) errors.confirm = "Passwords don't match";

  const valid =
    /^\S+@\S+\.\S+$/.test(form.email) &&
    form.password.length >= 8 &&
    (mode === 'signin' || (form.name && form.confirm === form.password));

  return (
    <IOSDevice>
      <div className="athenaeum" style={{
        width: '100%', height: '100%', background: 'var(--surface)',
        display: 'flex', flexDirection: 'column',
        minHeight: 0,
      }}>
        {/* Top rail — wordmark + Help link, mirrors desktop */}
        <header style={{
          padding: '14px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid var(--line)',
          flexShrink: 0,
        }}>
          <div className="wordmark" style={{ fontSize: 20, color: 'var(--ink)' }}>
            Athenæum
          </div>
          <a href="#" style={{
            fontSize: 13, color: 'var(--ink-2)', textDecoration: 'none', fontWeight: 500,
          }}>
            Help
          </a>
        </header>

        {/* Body */}
        <div style={{
          flex: 1, minHeight: 0,
          padding: '22px 24px 20px',
          display: 'flex', flexDirection: 'column',
          overflowY: 'auto',
        }}>
          <div>
            <h1 style={{
              margin: 0,
              fontFamily: 'var(--sans)', fontWeight: 600,
              fontSize: 26, lineHeight: 1.1, letterSpacing: '-0.025em',
              color: 'var(--ink)',
            }}>
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </h1>
            <p style={{
              margin: '6px 0 0', color: 'var(--ink-3)', fontSize: 13.5, lineHeight: 1.5,
            }}>
              {mode === 'signin'
                ? 'Welcome back. Manage your borrows and reservations.'
                : 'Free for members. Borrow up to 8 titles at once.'}
            </p>
          </div>

          <div key={mode} style={{
            display: 'flex', flexDirection: 'column', gap: 14, marginTop: 18,
            animation: 'fadeIn 180ms var(--ease-out) both',
          }}>
            {mode === 'register' && (
              <AuthField label="Full name" type="text" value={form.name}
                placeholder="Jane Forrester"
                onChange={(v)=>set('name',v)}
                onBlur={() => touch('name')}/>
            )}
            <AuthField label="Email" type="email" value={form.email}
              placeholder="you@library.org"
              onChange={(v)=>set('email',v)}
              onBlur={() => touch('email')}
              error={touched.email && errors.email}/>
            <AuthField
              label="Password"
              labelTrailing={mode === 'signin' && (
                <a href="#" style={{
                  fontSize: 13, color: 'var(--ink-2)', textDecoration: 'none',
                }}>Forgot?</a>
              )}
              type={showPwd ? 'text' : 'password'} value={form.password}
              placeholder={mode === 'register' ? '8+ characters' : 'Your password'}
              onChange={(v)=>set('password',v)}
              onBlur={() => touch('password')}
              error={touched.password && errors.password}
              hint={mode === 'register' && !errors.password && form.password
                ? <PasswordStrength value={form.password}/>
                : null}
              trailing={
                <button type="button" onClick={() => setShowPwd(s => !s)} style={pwdToggleStyle}>
                  {showPwd ? 'Hide' : 'Show'}
                </button>
              }/>
            {mode === 'register' && (
              <AuthField label="Confirm password"
                type={showPwd ? 'text' : 'password'} value={form.confirm}
                placeholder="Repeat password"
                onChange={(v)=>set('confirm',v)}
                onBlur={() => touch('confirm')}
                error={touched.confirm && errors.confirm}/>
            )}
          </div>

          {/* Remember / terms */}
          <label style={{
            display: 'flex', alignItems: 'center', gap: 10,
            fontSize: 13, color: 'var(--ink-2)', cursor: 'pointer', userSelect: 'none',
            marginTop: 14,
          }}>
            <Checkbox checked={form.remember} onChange={(v)=>set('remember',v)}/>
            {mode === 'signin'
              ? 'Keep me signed in'
              : <>I agree to the <a href="#" style={{ color: 'var(--ink)', textDecoration: 'underline', textUnderlineOffset: 3 }}>library terms</a></>}
          </label>

          <button type="button" disabled={!valid} style={{
            marginTop: 14, height: 46, borderRadius: 10, border: 0,
            background: valid ? 'var(--ink)' : 'var(--inset)',
            color: valid ? 'var(--paper)' : 'var(--ink-4)',
            fontSize: 15, fontWeight: 500, flexShrink: 0,
            transition: 'background-color 200ms var(--ease-out)',
          }}>
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 12, marginTop: 14,
            color: 'var(--ink-4)', fontSize: 11, letterSpacing: '0.10em',
            flexShrink: 0,
          }}>
            <span style={{ flex: 1, height: 1, background: 'var(--line)' }}/>
            OR
            <span style={{ flex: 1, height: 1, background: 'var(--line)' }}/>
          </div>

          <button type="button" style={{
            marginTop: 10, height: 46, borderRadius: 10,
            border: '1px solid var(--line-strong)', background: 'var(--surface)', color: 'var(--ink)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            fontSize: 14, fontWeight: 500, flexShrink: 0,
          }}>
            <Ico.scan/> Scan library card
          </button>

          <div style={{
            marginTop: 16, textAlign: 'center',
            fontSize: 13.5, color: 'var(--ink-3)', flexShrink: 0,
          }}>
            {mode === 'signin' ? (
              <>No account?{' '}
                <button type="button" onClick={() => setMode('register')} style={inlineLinkStyle}>
                  Create one
                </button>
              </>
            ) : (
              <>Already a member?{' '}
                <button type="button" onClick={() => setMode('signin')} style={inlineLinkStyle}>
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer style={{
          padding: '12px 24px 16px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontSize: 11.5, color: 'var(--ink-3)',
          borderTop: '1px solid var(--line)',
          flexShrink: 0,
        }}>
          <span>© Athenæum · 1879</span>
          <div style={{ display: 'flex', gap: 14 }}>
            <a href="#" style={footerLink}>Privacy</a>
            <a href="#" style={footerLink}>Terms</a>
          </div>
        </footer>
      </div>
    </IOSDevice>
  );
}

Object.assign(window, { MemberAuth, MobileMemberAuth });
