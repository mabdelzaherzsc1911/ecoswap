import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { checkEmailExists, registerWithApi } from '../services/ecoswapAuthApi';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LEN = 8;

function getServerPasswordIssues(password) {
  if (!password) return [];
  const issues = [];
  if (password.length < MIN_PASSWORD_LEN) issues.push(`at least ${MIN_PASSWORD_LEN} characters`);
  if (!/[a-z]/.test(password)) issues.push('one lowercase letter');
  if (!/[A-Z]/.test(password)) issues.push('one uppercase letter');
  if (!/\d/.test(password)) issues.push('one digit');
  if (!/[^A-Za-z0-9]/.test(password)) issues.push('one symbol (e.g. !)');
  return issues;
}

function validateRegisterFields(name, email, password, confirm, agreed) {
  const fieldErrors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName) fieldErrors.name = 'Name is required.';
  if (!trimmedEmail) fieldErrors.email = 'Email is required.';
  else if (!EMAIL_RE.test(trimmedEmail)) fieldErrors.email = 'Enter a valid email address.';

  if (!password) fieldErrors.password = 'Password is required.';
  else {
    const pwIssues = getServerPasswordIssues(password);
    if (pwIssues.length) fieldErrors.password = `Password needs ${pwIssues.join(', ')}.`;
  }

  if (!confirm) fieldErrors.confirm = 'Confirm your password.';
  else if (password !== confirm) fieldErrors.confirm = 'Passwords do not match.';

  if (!agreed) fieldErrors.agreed = 'You must accept the terms to continue.';

  return fieldErrors;
}

function EcoHeroIllustration() {
  return (
    <svg
      className="h-auto w-full max-w-lg"
      viewBox="0 0 480 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <ellipse cx="240" cy="320" rx="200" ry="48" fill="#E8EDE5" />
      <path
        d="M80 280c40-80 120-120 200-100s140 60 160 140c-60 20-200-10-360-40z"
        fill="#EDE8DC"
        opacity="0.9"
      />
      <circle cx="400" cy="72" r="28" fill="#F5D547" />
      <path d="M400 44v8M400 92v8M372 72h8M420 72h8M382 54l6 6M406 80l6 6M382 90l6-6M406 64l6-6" stroke="#D4A017" strokeWidth="3" strokeLinecap="round" />
      <rect x="228" y="140" width="24" height="120" rx="4" fill="#5A7A6E" />
      <path d="M240 40 L280 140 L200 140 Z" fill="#2F855A" />
      <path d="M240 70 L305 145 L175 145 Z" fill="#3D9669" opacity="0.85" />
      <path d="M240 100 L315 150 L165 150 Z" fill="#4DAA78" opacity="0.7" />
      <ellipse cx="248" cy="268" rx="36" ry="14" fill="#8B6914" />
      <rect x="220" y="248" width="56" height="28" rx="6" fill="#A67C52" />
      <circle cx="248" cy="232" r="18" fill="#E8C547" />
      <circle cx="242" cy="228" r="6" fill="#F5E6A8" />
      <g>
        <path d="M120 268c-8-40 12-72 40-80s48 16 52 48-8 64-36 76-48-4-56-44z" fill="#C75C5C" />
        <path d="M108 268h64v52c0 8-6 14-14 14h-36c-8 0-14-6-14-14v-52z" fill="#6BA3D4" />
        <circle cx="140" cy="200" r="22" fill="#E8B4A0" />
        <ellipse cx="132" cy="312" rx="14" ry="8" fill="#8B6914" />
        <ellipse cx="156" cy="312" rx="14" ry="8" fill="#8B6914" />
      </g>
      <g>
        <path d="M360 260c12-36 4-68-16-80s-44-4-56 28-8 60 12 76 44 12 60-24z" fill="#2F7A7A" />
        <path d="M328 264h72v56c0 8-8 14-18 14h-36c-10 0-18-6-18-14v-56z" fill="#2C3E50" />
        <circle cx="364" cy="196" r="20" fill="#D4A574" />
        <path d="M352 220h28v8c0 12-8 20-20 24-10-4-16-14-16-26v-6z" fill="#1a1a1a" />
        <rect x="368" y="248" width="40" height="32" rx="6" fill="#6B4E3D" />
      </g>
      <rect x="312" y="272" width="64" height="80" rx="10" fill="#2F855A" />
      <path
        d="M328 288h32M328 304h32M328 320h32"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path d="M344 272 L332 256 L356 256 Z" fill="white" opacity="0.95" />
      <ellipse cx="344" cy="256" rx="10" ry="4" fill="white" opacity="0.6" />
      <path d="M40 320 Q120 280 200 300 T400 308" stroke="#2F855A" strokeWidth="6" strokeLinecap="round" opacity="0.35" fill="none" />
      <circle cx="64" cy="300" r="16" fill="#2F855A" opacity="0.45" />
      <circle cx="420" cy="312" r="20" fill="#2F855A" opacity="0.35" />
    </svg>
  );
}

function IconUser(props) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  );
}

function IconMail(props) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  );
}

function IconLock(props) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}

function IconEye(props) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function IconEyeSlash(props) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.274M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  );
}

function passwordStrengthScore(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (pw.length >= 12) s += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s += 1;
  if (/\d/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw)) s += 1;
  return Math.min(s, 4);
}

const inputShell =
  'peer w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-[15px] text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/15';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [emailTaken, setEmailTaken] = useState(null);
  const [checkingEmail, setCheckingEmail] = useState(false);

  const strength = useMemo(() => passwordStrengthScore(password), [password]);
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength] || '';
  const passwordsMatch = confirm.length > 0 && password === confirm;
  const passwordsConflict = confirm.length > 0 && password !== confirm;

  const runValidation = (n, em, pw, cf, ag) => validateRegisterFields(n, em, pw, cf, ag);

  const verifyEmailAvailable = async (rawEmail) => {
    const trimmed = rawEmail.trim();
    if (!trimmed || !EMAIL_RE.test(trimmed)) {
      setEmailTaken(null);
      return true;
    }
    setCheckingEmail(true);
    try {
      const exists = await checkEmailExists(trimmed);
      setEmailTaken(exists);
      if (exists) {
        setFieldErrors((prev) => ({
          ...prev,
          email: 'This email is already registered. Sign in instead.',
        }));
        return false;
      }
      setFieldErrors((prev) => {
        const next = { ...prev };
        if (next.email?.includes('already registered')) delete next.email;
        return next;
      });
      return true;
    } catch {
      setEmailTaken(null);
      return true;
    } finally {
      setCheckingEmail(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setTouched({ name: true, email: true, password: true, confirm: true, agreed: true });
    const next = runValidation(name, email, password, confirm, agreed);
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    const emailOk = await verifyEmailAvailable(email);
    if (!emailOk) return;

    setSubmitting(true);
    try {
      const data = await registerWithApi({
        displayName: name.trim(),
        email: email.trim(),
        password,
      });
      
      const hasToken = Boolean(data?.token ?? data?.Token ?? data?.accessToken ?? data?.access_token);
      navigate(hasToken ? '/' : '/login');
    } catch (err) {
      setApiError(err?.message || 'Registration failed. Try again or check the server URL.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-surface">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row lg:items-stretch">
        <div className="relative flex flex-1 flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 lg:py-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgb(148 163 184 / 0.35) 1px, transparent 0)`,
              backgroundSize: '24px 24px',
            }}
            aria-hidden
          />

          <div className="relative">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-accent"
            >
              <span aria-hidden className="text-lg leading-none">
                ←
              </span>
              Back to home
            </Link>

            <div className="mt-8 max-w-md">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Get started</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Create your account
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Join the community in a few steps. We keep your profile secure and your data private.
              </p>
            </div>

            <div className="mt-10 max-w-md rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-card-lg backdrop-blur-sm sm:p-8">
              <form className="space-y-5" onSubmit={onSubmit} noValidate>
                {apiError ? (
                  <p
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                    role="alert"
                  >
                    {apiError}
                  </p>
                ) : null}
                <div>
                  <label htmlFor="reg-name" className="mb-1.5 block text-sm font-semibold text-slate-800">
                    Full name
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <IconUser className="h-5 w-5" />
                    </span>
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (touched.name) setFieldErrors(runValidation(e.target.value, email, password, confirm, agreed));
                      }}
                      onBlur={() => {
                        setTouched((t) => ({ ...t, name: true }));
                        setFieldErrors(runValidation(name, email, password, confirm, agreed));
                      }}
                      aria-invalid={touched.name && fieldErrors.name ? 'true' : 'false'}
                      className={`${inputShell} ${touched.name && fieldErrors.name ? 'border-red-300 focus:border-red-400 focus:ring-red-200' : ''}`}
                      placeholder="Jane Doe"
                    />
                  </div>
                  {touched.name && fieldErrors.name ? (
                    <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.name}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="reg-email" className="mb-1.5 block text-sm font-semibold text-slate-800">
                    Work email
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <IconMail className="h-5 w-5" />
                    </span>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailTaken(null);
                        if (touched.email) setFieldErrors(runValidation(name, e.target.value, password, confirm, agreed));
                      }}
                      onBlur={async () => {
                        setTouched((t) => ({ ...t, email: true }));
                        setFieldErrors(runValidation(name, email, password, confirm, agreed));
                        await verifyEmailAvailable(email);
                      }}
                      aria-invalid={touched.email && fieldErrors.email ? 'true' : 'false'}
                      className={`${inputShell} ${touched.email && fieldErrors.email ? 'border-red-300 focus:border-red-400 focus:ring-red-200' : emailTaken === false && email.trim() ? 'border-emerald-300/80' : ''}`}
                      placeholder="you@company.com"
                    />
                  </div>
                  {checkingEmail && (
                    <p className="mt-1.5 text-xs font-medium text-slate-500">Checking email…</p>
                  )}
                  {touched.email && fieldErrors.email ? (
                    <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.email}</p>
                  ) : emailTaken === false && email.trim() && !checkingEmail ? (
                    <p className="mt-1.5 text-xs font-medium text-emerald-700">Email is available.</p>
                  ) : null}
                </div>

                <div>
                  <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
                    <label htmlFor="reg-password" className="text-sm font-semibold text-slate-800">
                      Password
                    </label>
                    {password.length > 0 && (
                      <span
                        className={`text-xs font-medium ${
                          strength <= 1
                            ? 'text-amber-600'
                            : strength <= 2
                              ? 'text-amber-700'
                              : strength === 3
                                ? 'text-emerald-700'
                                : 'text-emerald-800'
                        }`}
                      >
                        {strengthLabel}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <IconLock className="h-5 w-5" />
                    </span>
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (touched.password) setFieldErrors(runValidation(name, email, e.target.value, confirm, agreed));
                      }}
                      onBlur={() => {
                        setTouched((t) => ({ ...t, password: true }));
                        setFieldErrors(runValidation(name, email, password, confirm, agreed));
                      }}
                      aria-invalid={touched.password && fieldErrors.password ? 'true' : 'false'}
                      className={`${inputShell} pr-12 ${touched.password && fieldErrors.password ? 'border-red-300 focus:border-red-400 focus:ring-red-200' : ''}`}
                      placeholder="At least 8 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <IconEyeSlash className="h-5 w-5" /> : <IconEye className="h-5 w-5" />}
                    </button>
                  </div>
                  {touched.password && fieldErrors.password ? (
                    <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.password}</p>
                  ) : null}
                  <div className="mt-2 flex gap-1" role="status" aria-live="polite">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          i < strength
                            ? strength <= 1
                              ? 'bg-amber-400'
                              : strength <= 2
                                ? 'bg-amber-500'
                                : strength === 3
                                  ? 'bg-emerald-500'
                                  : 'bg-emerald-600'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="mb-1.5 block text-sm font-semibold text-slate-800">
                    Confirm password
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <IconLock className="h-5 w-5" />
                    </span>
                    <input
                      id="reg-confirm"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirm}
                      onChange={(e) => {
                        setConfirm(e.target.value);
                        if (touched.confirm) setFieldErrors(runValidation(name, email, password, e.target.value, agreed));
                      }}
                      onBlur={() => {
                        setTouched((t) => ({ ...t, confirm: true }));
                        setFieldErrors(runValidation(name, email, password, confirm, agreed));
                      }}
                      aria-invalid={touched.confirm && (fieldErrors.confirm || passwordsConflict) ? 'true' : 'false'}
                      className={`${inputShell} pr-12 ${passwordsConflict || (touched.confirm && fieldErrors.confirm) ? 'border-red-300 focus:border-red-400 focus:ring-red-200' : passwordsMatch ? 'border-emerald-300/80 focus:border-emerald-500 focus:ring-emerald-200' : ''}`}
                      placeholder="Repeat your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                      aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirm ? <IconEyeSlash className="h-5 w-5" /> : <IconEye className="h-5 w-5" />}
                    </button>
                  </div>
                  {(passwordsConflict || (touched.confirm && fieldErrors.confirm)) && (
                    <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                      {fieldErrors.confirm || 'Passwords do not match.'}
                    </p>
                  )}
                  {passwordsMatch && (
                    <p className="mt-1.5 text-xs font-medium text-emerald-700" role="status">
                      Passwords match.
                    </p>
                  )}
                </div>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-slate-50/80 p-3.5 transition hover:border-slate-200 ${touched.agreed && fieldErrors.agreed ? 'border-red-200' : 'border-slate-100'}`}
                >
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => {
                      setAgreed(e.target.checked);
                      if (touched.agreed) setFieldErrors(runValidation(name, email, password, confirm, e.target.checked));
                    }}
                    onBlur={() => {
                      setTouched((t) => ({ ...t, agreed: true }));
                      setFieldErrors(runValidation(name, email, password, confirm, agreed));
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-accent focus:ring-accent/25"
                  />
                  <span className="text-sm leading-snug text-slate-600">
                    I agree to the{' '}
                    <span className="font-medium text-slate-800">Terms of Service</span> and{' '}
                    <span className="font-medium text-slate-800">Privacy Policy</span>.
                  </span>
                </label>
                {touched.agreed && fieldErrors.agreed ? (
                  <p className="-mt-2 text-xs font-medium text-red-600">{fieldErrors.agreed}</p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting || !agreed}
                  className="w-full rounded-xl bg-accent py-3.5 text-[15px] font-semibold text-white shadow-fab transition hover:bg-accent/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? 'Creating account…' : 'Create account'}
                </button>
              </form>
            </div>

            <p className="mt-8 text-center text-sm text-slate-600 lg:text-left">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-accent underline-offset-2 hover:underline">
               sign in
              </Link>
            </p>
          </div>
        </div>

        <div className="relative flex flex-1 flex-col justify-center overflow-hidden bg-slate-50/80 px-6 py-12 lg:bg-gradient-to-br lg:from-emerald-50/90 lg:via-slate-50 lg:to-teal-50/50 lg:py-16">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/60 via-transparent to-transparent" aria-hidden />
          <div className="relative mx-auto w-full max-w-md lg:max-w-lg">
       <EcoHeroIllustration />
          </div>
        </div>
      </div>
    </div>
  );
}
