// Staff Auth — minimal, clean. Same visual language as Member auth,
// but with a quiet STAFF eyebrow and dark theme. Three-step flow.

function StaffAuth({ width = 1440, height = 980 }) {
  const [step, setStep] = React.useState(1);
  const [submitting, setSubmitting] = React.useState(false);

  // Step 1 — credentials
  const [creds, setCreds] = React.useState({ id: '', password: '', remember: true });
  const [touched1, setTouched1] = React.useState({});
  const [showPwd, setShowPwd] = React.useState(false);
  const credErrors = {};
  if (creds.id && !/^[A-Za-z0-9._@-]+$/.test(creds.id)) credErrors.id = 'Use a staff ID or email';
  if (creds.password && creds.password.length < 8) credErrors.password = 'At least 8 characters';
  const canStep1 = creds.id && creds.password && Object.keys(credErrors).length === 0 && !submitting;

  // Step 2 — OTP
  const [otp, setOtp] = React.useState(['', '', '', '', '', '']);
  const otpRefs = React.useRef([]);
  const [otpError, setOtpError] = React.useState('');
  const otpComplete = otp.every(d => d !== '');

  // Step 3 — station
  const branches = [
    { id: 'central',    name: 'Central Branch',      desks: 4, busy: '2 staff on shift' },
    { id: 'eastside',   name: 'Eastside Annex',      desks: 2, busy: '1 staff on shift' },
    { id: 'university', name: 'University Reading',  desks: 3, busy: '3 staff on shift' },
    { id: 'archive',    name: 'Special Collections', desks: 1, busy: 'By appointment' },
  ];
  const [branch, setBranch] = React.useState('central');
  const [desk, setDesk] = React.useState(2);

  const advance = (next) => {
    setSubmitting(true);
    setTimeout(() => { setSubmitting(false); setStep(next); }, 900);
  };
  const submitStep1 = (e) => {
    e.preventDefault();
    setTouched1({ id: true, password: true });
    if (!canStep1) return;
    advance(2);
  };
  const submitOtp = () => {
    if (!otpComplete) return;
    if (otp.join('') === '000000') {
      setOtpError("That code didn't match. Try again or request a new one.");
      return;
    }
    setOtpError('');
    advance(3);
  };
  const submitStation = () => advance(4);

  const onOtpChange = (i, v) => {
    const cleaned = v.replace(/\D/g, '').slice(0, 1);
    setOtpError('');
    setOtp(prev => { const n = [...prev]; n[i] = cleaned; return n; });
    if (cleaned && i < 5) setTimeout(() => otpRefs.current[i + 1]?.focus(), 0);
  };
  const onOtpKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };
  const onOtpPaste = (e) => {
    const raw = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!raw) return;
    e.preventDefault();
    setOtp(raw.split('').concat(Array(6 - raw.length).fill('')).slice(0, 6));
    setTimeout(() => otpRefs.current[Math.min(raw.length, 5)]?.focus(), 0);
  };
  React.useEffect(() => {
    if (otp.every(d => d !== '') && step === 2 && !submitting) submitOtp();
    // eslint-disable-next-line
  }, [otp.join('')]);

  return (
    <div className="athenaeum theme-dark" style={{
      width, height, background: 'var(--surface)',
      color: 'var(--ink)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* ── Top rail ─────────────────────────────────────────── */}
      <header style={{
        padding: '32px 56px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--line)',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <div className="wordmark" style={{ fontSize: 22, color: 'var(--ink)' }}>
            Athenæum
          </div>
          <span style={{
            fontSize: 11, color: 'var(--ink-3)', letterSpacing: '0.18em', fontWeight: 500,
            border: '1px solid var(--line)',
            padding: '3px 8px', borderRadius: 4,
          }}>STAFF</span>
        </div>
        <a href="#" style={{
          fontSize: 14, color: 'var(--ink-2)', textDecoration: 'none',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          ← Members entrance
        </a>
      </header>

      {/* ── Form column ─────────────────────────────────────── */}
      <main style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px',
      }}>
        <div style={{ width: '100%', maxWidth: 460 }}>
          {/* Quiet step pill */}
          <div style={{
            fontSize: 12, color: 'var(--ink-3)', letterSpacing: '0.16em', fontWeight: 500,
            marginBottom: 18,
          }}>
            STEP {step <= 3 ? step : 3} OF 3
          </div>

          <AnimatedView viewKey={'step' + step} duration={200}>
            {step === 1 && (
              <Step1Credentials
                creds={creds} setCreds={setCreds}
                touched={touched1} setTouched={setTouched1}
                errors={credErrors} canSubmit={canStep1}
                showPwd={showPwd} setShowPwd={setShowPwd}
                submitting={submitting} onSubmit={submitStep1}
              />
            )}
            {step === 2 && (
              <Step2OTP
                id={creds.id} otp={otp} otpRefs={otpRefs}
                onOtpChange={onOtpChange} onOtpKey={onOtpKey} onOtpPaste={onOtpPaste}
                error={otpError} submitting={submitting}
                onResend={() => { setOtp(['','','','','','']); setOtpError(''); otpRefs.current[0]?.focus(); }}
                onBack={() => setStep(1)}
              />
            )}
            {step === 3 && (
              <Step3Station
                branches={branches} branch={branch} setBranch={setBranch}
                desk={desk} setDesk={setDesk}
                submitting={submitting}
                onSubmit={submitStation}
                onBack={() => setStep(2)}
              />
            )}
            {step === 4 && (
              <StepDone
                staffId={creds.id || 'hkowalski'}
                branch={branches.find(b => b.id === branch)?.name || 'Central Branch'}
                desk={desk}
              />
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
        <span>© Athenæum · All sessions are logged</span>
        <div style={{ display: 'flex', gap: 22 }}>
          <a href="#" style={footerLink}>Status</a>
          <a href="#" style={footerLink}>Support · ext. 3104</a>
          <a href="#" style={footerLink}>Docs</a>
        </div>
      </footer>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// STEP 1 — Credentials
// ─────────────────────────────────────────────────────────────
function Step1Credentials({ creds, setCreds, touched, setTouched, errors, canSubmit, showPwd, setShowPwd, submitting, onSubmit }) {
  const set = (k, v) => setCreds(c => ({ ...c, [k]: v }));
  const touch = (k) => setTouched(t => ({ ...t, [k]: true }));
  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      <div>
        <h1 style={{
          margin: 0,
          fontFamily: 'var(--sans)', fontWeight: 600,
          fontSize: 34, lineHeight: 1.1, letterSpacing: '-0.025em',
          color: 'var(--ink)',
        }}>
          Sign in to your station
        </h1>
        <p style={{
          margin: '12px 0 0',
          color: 'var(--ink-3)', fontSize: 15, lineHeight: 1.5,
        }}>
          Use your staff ID or work email to open the day's circulation desk.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AuthField
          label="Staff ID or email" type="text" value={creds.id}
          placeholder="hkowalski"
          onChange={(v) => set('id', v)}
          onBlur={() => touch('id')}
          error={touched.id && errors.id}
        />
        <AuthField
          label="Password"
          labelTrailing={
            <a href="#" style={{
              fontSize: 13, color: 'var(--ink-2)', textDecoration: 'none',
            }}>Forgot?</a>
          }
          type={showPwd ? 'text' : 'password'} value={creds.password}
          placeholder="Your password"
          onChange={(v) => set('password', v)}
          onBlur={() => touch('password')}
          error={touched.password && errors.password}
          trailing={
            <button type="button" onClick={() => setShowPwd(s => !s)} style={pwdToggleStyle}>
              {showPwd ? 'Hide' : 'Show'}
            </button>
          }
        />
      </div>

      <label style={{
        display: 'flex', alignItems: 'center', gap: 10,
        fontSize: 14, color: 'var(--ink-2)', cursor: 'pointer', userSelect: 'none',
        marginTop: -8,
      }}>
        <Checkbox checked={creds.remember} onChange={(v) => set('remember', v)}/>
        Trust this station
      </label>

      <button type="submit" disabled={!canSubmit} style={primaryButton(canSubmit)}>
        {submitting ? (<><Spinner/> <span>Authenticating…</span></>) : <span>Continue</span>}
      </button>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 14,
        fontSize: 12, color: 'var(--ink-4)', letterSpacing: '0.10em',
      }}>
        <span style={{ flex: 1, height: 1, background: 'var(--line)' }}/>
        OR
        <span style={{ flex: 1, height: 1, background: 'var(--line)' }}/>
      </div>

      <button type="button" style={ghostButton}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
          <rect x="3" y="5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M3 9h14M6 12h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <span>Tap employee badge</span>
      </button>
    </form>
  );
}

// ─────────────────────────────────────────────────────────────
// STEP 2 — OTP
// ─────────────────────────────────────────────────────────────
function Step2OTP({ id, otp, otpRefs, onOtpChange, onOtpKey, onOtpPaste, error, submitting, onResend, onBack }) {
  React.useEffect(() => { otpRefs.current[0]?.focus(); }, []);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{
          margin: 0,
          fontFamily: 'var(--sans)', fontWeight: 600,
          fontSize: 34, lineHeight: 1.1, letterSpacing: '-0.025em',
          color: 'var(--ink)',
        }}>
          Verify it's you
        </h1>
        <p style={{
          margin: '12px 0 0',
          color: 'var(--ink-3)', fontSize: 15, lineHeight: 1.5,
        }}>
          Enter the 6-digit code from your authenticator for{' '}
          <span style={{ color: 'var(--ink)' }}>{id || 'your account'}</span>.
        </p>
      </div>

      <div onPaste={onOtpPaste} style={{
        display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8,
      }}>
        {otp.map((d, i) => (
          <input
            key={i}
            ref={el => otpRefs.current[i] = el}
            type="text" inputMode="numeric" maxLength={1}
            value={d}
            onChange={(e) => onOtpChange(i, e.target.value)}
            onKeyDown={(e) => onOtpKey(i, e)}
            style={{
              width: '100%', height: 56,
              background: 'var(--surface)', color: 'var(--ink)',
              border: '1px solid ' + (error ? 'var(--stamp)' : d ? 'var(--ink)' : 'var(--line-strong)'),
              borderRadius: 10,
              fontFamily: 'inherit', fontSize: 22, fontWeight: 500,
              textAlign: 'center', outline: 'none',
              transition: 'border-color 180ms var(--ease-out)',
            }}
          />
        ))}
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontSize: 13.5, color: 'var(--ink-3)',
      }}>
        {error ? (
          <span style={{ color: 'var(--stamp)' }}>{error}</span>
        ) : (
          <span>Code expires in 4:53</span>
        )}
        <button type="button" onClick={onResend} style={inlineLinkStyle}>
          Resend code
        </button>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="button" onClick={onBack} style={backButton}>← Back</button>
        <button type="button" disabled={submitting || !otp.every(d=>d)}
          onClick={() => {}}
          style={{ ...primaryButton(otp.every(d=>d)), flex: 1 }}>
          {submitting ? (<><Spinner/> <span>Verifying…</span></>) : <span>Verify</span>}
        </button>
      </div>

      <p style={{
        margin: 0, color: 'var(--ink-3)', fontSize: 13, lineHeight: 1.5,
      }}>
        Lost your device? <a href="#" style={{ color: 'var(--ink-2)', textDecoration: 'underline', textUnderlineOffset: 3 }}>Use a backup code</a> or contact your branch manager.
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// STEP 3 — Station
// ─────────────────────────────────────────────────────────────
function Step3Station({ branches, branch, setBranch, desk, setDesk, submitting, onSubmit, onBack }) {
  const selectedBranch = branches.find(b => b.id === branch);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      <div>
        <h1 style={{
          margin: 0,
          fontFamily: 'var(--sans)', fontWeight: 600,
          fontSize: 34, lineHeight: 1.1, letterSpacing: '-0.025em',
          color: 'var(--ink)',
        }}>
          Pick your station
        </h1>
        <p style={{
          margin: '12px 0 0',
          color: 'var(--ink-3)', fontSize: 15, lineHeight: 1.5,
        }}>
          Choose a branch and desk. Your shift activity logs against this station.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ fontSize: 13.5, color: 'var(--ink-2)', fontWeight: 500 }}>
          Branch
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {branches.map(b => {
            const active = branch === b.id;
            return (
              <button key={b.id} type="button" onClick={() => setBranch(b.id)} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 16px', borderRadius: 10,
                background: active ? 'var(--inset)' : 'transparent',
                border: '1px solid ' + (active ? 'var(--ink)' : 'var(--line)'),
                color: 'var(--ink)', cursor: 'pointer', textAlign: 'left',
                transition: 'background-color 180ms var(--ease-out), border-color 180ms var(--ease-out)',
              }}>
                <span style={{
                  width: 16, height: 16, borderRadius: '50%',
                  border: '1.5px solid ' + (active ? 'var(--ink)' : 'var(--line-strong)'),
                  background: active ? 'var(--ink)' : 'transparent',
                  flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background-color 180ms var(--ease-out), border-color 180ms var(--ease-out)',
                }}>
                  {active && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--paper)' }}/>}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{b.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 2 }}>
                    {b.busy}
                  </div>
                </div>
                <span style={{
                  fontSize: 12, color: 'var(--ink-3)',
                  border: '1px solid var(--line)', padding: '3px 8px', borderRadius: 4,
                }}>{b.desks} desks</span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ fontSize: 13.5, color: 'var(--ink-2)', fontWeight: 500 }}>
          Desk number
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          {Array.from({ length: selectedBranch?.desks || 1 }).map((_, i) => {
            const n = i + 1;
            const active = desk === n;
            return (
              <button key={n} type="button" onClick={() => setDesk(n)} style={{
                flex: 1, height: 48, borderRadius: 10,
                background: active ? 'var(--ink)' : 'transparent',
                color: active ? 'var(--paper)' : 'var(--ink)',
                border: '1px solid ' + (active ? 'var(--ink)' : 'var(--line-strong)'),
                fontFamily: 'inherit', fontSize: 15, fontWeight: 500,
                cursor: 'pointer',
                transition: 'background-color 180ms var(--ease-out), color 180ms var(--ease-out), border-color 180ms var(--ease-out)',
              }}>#{n}</button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="button" onClick={onBack} style={backButton}>← Back</button>
        <button type="button" onClick={onSubmit} disabled={submitting}
          style={{ ...primaryButton(true), flex: 1 }}>
          {submitting ? (<><Spinner/> <span>Opening desk…</span></>) : <span>Open the desk</span>}
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Done
// ─────────────────────────────────────────────────────────────
function StepDone({ staffId, branch, desk }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
        fontFamily: 'var(--display)', fontWeight: 400,
        fontSize: 40, lineHeight: 1.08, letterSpacing: '-0.02em',
        color: 'var(--ink)',
      }}>
        Your desk is open
      </h1>
      <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 15.5, lineHeight: 1.55 }}>
        Welcome back, <span style={{ color: 'var(--ink)' }}>{staffId}</span>. You're signed in at{' '}
        <span style={{ color: 'var(--ink)' }}>{branch}</span>, desk #{desk}.
      </p>
      <div style={{ marginTop: 8 }}>
        <button type="button" style={primaryButton(true)}>
          Enter circulation
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Shared atoms
// ─────────────────────────────────────────────────────────────
function AuthField({ label, labelTrailing, type, value, placeholder, onChange, onBlur, error, hint, trailing }) {
  const [focused, setFocused] = React.useState(false);
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{
        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 13.5, color: 'var(--ink-2)', fontWeight: 500 }}>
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
            color: 'var(--ink)', fontFamily: 'inherit', fontSize: 15, fontWeight: 400,
          }}
        />
        {trailing}
      </div>
      {(error || hint) && (
        <div style={{ fontSize: 12.5, lineHeight: 1.4, marginTop: 2 }}>
          {error ? (
            <span style={{ color: 'var(--stamp)' }}>{error}</span>
          ) : (
            <span style={{ color: 'var(--ink-3)' }}>{hint}</span>
          )}
        </div>
      )}
    </label>
  );
}

function Checkbox({ checked, onChange }) {
  return (
    <span
      role="checkbox" tabIndex={0} aria-checked={checked}
      onClick={() => onChange(!checked)}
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

function Spinner() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" style={{ animation: 'spin 700ms linear infinite' }}>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" fill="none" opacity="0.25"/>
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

const primaryButton = (active) => ({
  height: 48, borderRadius: 10, border: 0,
  background: active ? 'var(--ink)' : 'var(--inset)',
  color: active ? 'var(--paper)' : 'var(--ink-4)',
  fontSize: 15, fontWeight: 500,
  cursor: active ? 'pointer' : 'not-allowed',
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
  transition: 'background-color 200ms var(--ease-out), color 200ms var(--ease-out)',
});

const ghostButton = {
  height: 48, borderRadius: 10,
  border: '1px solid var(--line-strong)',
  background: 'var(--surface)', color: 'var(--ink)',
  fontSize: 14.5, fontWeight: 500, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
  transition: 'background-color 200ms var(--ease-out), border-color 200ms var(--ease-out)',
};

const backButton = {
  height: 48, padding: '0 18px 0 14px', borderRadius: 10,
  background: 'var(--card)', color: 'var(--ink)',
  border: '1px solid var(--line-strong)',
  fontSize: 14.5, fontWeight: 600, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', gap: 8,
  boxShadow: '0 1px 2px rgba(0,0,0,.04)',
};

const pwdToggleStyle = {
  height: 32, padding: '0 12px', marginRight: 6,
  border: 0, background: 'transparent', color: 'var(--ink-3)',
  fontSize: 12.5, fontWeight: 500, cursor: 'pointer', borderRadius: 6,
};

const inlineLinkStyle = {
  background: 0, border: 0, padding: 0, cursor: 'pointer',
  font: 'inherit', color: 'var(--ink)', fontWeight: 500,
  textDecoration: 'underline', textUnderlineOffset: 3,
};

const footerLink = {
  color: 'var(--ink-3)', textDecoration: 'none',
};

// Inject keyframes
if (typeof document !== 'undefined' && !document.getElementById('__staff-auth-css')) {
  const s = document.createElement('style');
  s.id = '__staff-auth-css';
  s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
}

// ─────────────────────────────────────────────────────────────
// Mobile staff auth
// ─────────────────────────────────────────────────────────────
function MobileStaffAuth() {
  const [step, setStep] = React.useState(1);
  const [creds, setCreds] = React.useState({ id: '', password: '' });
  const [otp, setOtp] = React.useState(['', '', '', '', '', '']);
  const otpRefs = React.useRef([]);
  const canStep1 = creds.id && creds.password.length >= 8;

  return (
    <IOSDevice title="Athenæum Staff" dark>
      <div className="athenaeum theme-dark" style={{
        width: '100%', height: '100%', background: 'var(--surface)',
        color: 'var(--ink)',
        display: 'flex', flexDirection: 'column',
        padding: '20px 24px 28px',
        overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <div className="wordmark" style={{ fontSize: 20, color: 'var(--ink)' }}>Athenæum</div>
          <span style={{
            fontSize: 10.5, color: 'var(--ink-3)', letterSpacing: '0.18em', fontWeight: 500,
            border: '1px solid var(--line)', padding: '2px 7px', borderRadius: 4,
          }}>STAFF</span>
        </div>

        <div style={{
          fontSize: 11.5, color: 'var(--ink-3)', letterSpacing: '0.16em', fontWeight: 500,
          marginTop: 22,
        }}>
          STEP {step <= 3 ? step : 3} OF 3
        </div>

        <AnimatedView viewKey={'mstep' + step} duration={180}>
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 12 }}>
              <h2 style={{
                margin: 0,
                fontFamily: 'var(--sans)', fontWeight: 600,
                fontSize: 26, lineHeight: 1.1, letterSpacing: '-0.025em',
                color: 'var(--ink)',
              }}>Sign in to your station</h2>
              <AuthField label="Staff ID or email" type="text" value={creds.id}
                placeholder="hkowalski" onChange={v => setCreds(c => ({ ...c, id: v }))}/>
              <AuthField label="Password" type="password" value={creds.password}
                placeholder="Your password" onChange={v => setCreds(c => ({ ...c, password: v }))}/>
              <button type="button" onClick={() => canStep1 && setStep(2)}
                disabled={!canStep1} style={primaryButton(canStep1)}>
                Continue
              </button>
              <button type="button" style={ghostButton}>Tap employee badge</button>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 12 }}>
              <h2 style={{
                margin: 0,
                fontFamily: 'var(--sans)', fontWeight: 600,
                fontSize: 26, lineHeight: 1.1, letterSpacing: '-0.025em',
                color: 'var(--ink)',
              }}>Verify it's you</h2>
              <p style={{ margin: 0, color: 'var(--ink-3)', fontSize: 14.5, lineHeight: 1.5 }}>
                Enter the 6-digit code from your authenticator.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 6 }}>
                {otp.map((d, i) => (
                  <input key={i}
                    ref={el => otpRefs.current[i] = el}
                    type="text" inputMode="numeric" maxLength={1} value={d}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g,'').slice(0,1);
                      setOtp(prev => { const n=[...prev]; n[i]=v; return n; });
                      if (v && i<5) setTimeout(() => otpRefs.current[i+1]?.focus(),0);
                    }}
                    style={{
                      width: '100%', height: 50,
                      background: 'var(--surface)', color: 'var(--ink)',
                      border: '1px solid ' + (d ? 'var(--ink)' : 'var(--line-strong)'),
                      borderRadius: 8,
                      fontFamily: 'inherit', fontSize: 20, fontWeight: 500,
                      textAlign: 'center', outline: 'none',
                      transition: 'border-color 180ms var(--ease-out)',
                    }}/>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setStep(1)} style={backButton}>← Back</button>
                <button type="button" disabled={!otp.every(d=>d)} onClick={() => setStep(3)}
                  style={{ ...primaryButton(otp.every(d=>d)), flex: 1 }}>
                  Verify
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--ink)', color: 'var(--paper)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5L10 17.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 style={{
                margin: 0,
                fontFamily: 'var(--sans)', fontWeight: 600,
                fontSize: 26, lineHeight: 1.1, letterSpacing: '-0.025em',
                color: 'var(--ink)',
              }}>Your desk is open</h2>
              <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 14.5, lineHeight: 1.5 }}>
                Signed in as <span style={{ color: 'var(--ink)' }}>{creds.id || 'hkowalski'}</span> at Central Branch, desk #2.
              </p>
              <button type="button" style={primaryButton(true)}>
                Enter circulation
              </button>
            </div>
          )}
        </AnimatedView>

        <div style={{
          marginTop: 'auto', paddingTop: 24, textAlign: 'center',
          fontSize: 12, color: 'var(--ink-3)',
        }}>
          © Athenæum · All sessions logged
        </div>
      </div>
    </IOSDevice>
  );
}

Object.assign(window, { StaffAuth, MobileStaffAuth });
