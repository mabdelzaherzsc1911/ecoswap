import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import loginImage from '../assets/images/login.png';
import { loginWithApi } from '../services/ecoswapAuthApi';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LEN = 6;

function validateLoginFields(email, password) {
  const fieldErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    fieldErrors.email = 'Email is required.';
  } else if (!EMAIL_RE.test(trimmedEmail)) {
    fieldErrors.email = 'Enter a valid email address.';
  }

  if (!password) {
    fieldErrors.password = 'Password is required.';
  } else if (password.length < MIN_PASSWORD_LEN) {
    fieldErrors.password = `Password must be at least ${MIN_PASSWORD_LEN} characters.`;
  }

  return fieldErrors;
}

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({ email: false, password: false });
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const runValidation = (nextEmail, nextPassword) => validateLoginFields(nextEmail, nextPassword);

  const handleBlurEmail = () => {
    setTouched((t) => ({ ...t, email: true }));
    setFieldErrors(runValidation(email, password));
  };

  const handleBlurPassword = () => {
    setTouched((t) => ({ ...t, password: true }));
    setFieldErrors(runValidation(email, password));
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    setApiError('');
    setTouched({ email: true, password: true });
    const next = runValidation(email, password);
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await loginWithApi(email.trim(), password, rememberMe);
      navigate('/', { state: { completeProfile: true } });
    } catch (err) {
      setApiError(err?.message || 'Login failed. Check your credentials or server URL.');
    } finally {
      setSubmitting(false);
    }
  };

  const emailError = touched.email ? fieldErrors.email : undefined;
  const passwordError = touched.password ? fieldErrors.password : undefined;

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-white">
      <div className="absolute left-6 top-6 z-20 sm:left-12 sm:top-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-[#467c6d]"
        >
          <span aria-hidden className="text-lg leading-none">
            ←
          </span>
          Back to home
        </Link>
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-6 pb-12 pt-24 sm:px-12 lg:grid-cols-12 lg:gap-8 lg:px-16 lg:pb-12 lg:pt-24">
        <div className="mx-auto flex w-full max-w-md flex-col justify-center md:mx-0 lg:col-span-5">
          <div className="mb-8 text-center md:text-left">
            <h2 className="mb-1 text-[36px] font-bold tracking-tight text-black">Login</h2>
            <p className="text-[15px] font-medium text-[#a3a3a3]">Enter your email and password to join us</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            {apiError ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-700 md:text-left">
                {apiError}
              </p>
            ) : null}
            <div>
              <label htmlFor="login-email" className="mb-2 block text-center text-[18px] font-bold text-black md:text-left">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (touched.email) setFieldErrors(runValidation(e.target.value, password));
                }}
                onBlur={handleBlurEmail}
                aria-invalid={emailError ? 'true' : 'false'}
                aria-describedby={emailError ? 'login-email-err' : undefined}
                className={`w-full rounded-full border px-5 py-[10px] text-[16px] outline-none transition-colors focus:border-[#467c6d] ${
                  emailError ? 'border-red-400' : 'border-gray-400'
                }`}
              />
              {emailError ? (
                <p id="login-email-err" className="mt-1.5 text-sm font-medium text-red-600 md:text-left">
                  {emailError}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="login-password" className="mb-2 block text-center text-[18px] font-bold text-black md:text-left">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (touched.password) setFieldErrors(runValidation(email, e.target.value));
                  }}
                  onBlur={handleBlurPassword}
                  aria-invalid={passwordError ? 'true' : 'false'}
                  aria-describedby={passwordError ? 'login-password-err' : undefined}
                  className={`w-full rounded-full border px-5 py-[10px] pr-12 text-[16px] outline-none transition-colors focus:border-[#467c6d] ${
                    passwordError ? 'border-red-400' : 'border-gray-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
              {passwordError ? (
                <p id="login-password-err" className="mt-1.5 text-sm font-medium text-red-600 md:text-left">
                  {passwordError}
                </p>
              ) : null}
            </div>

            <div className="mt-4 flex items-center justify-between px-2 text-[13px] text-gray-500">
              <label className="flex cursor-pointer select-none items-center gap-2">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-[#467c6d]"
                />
                Remember me
              </label>

              <Link to="/forgot-password" className="text-right text-gray-400 transition-colors hover:text-[#467c6d]">
                Forgot your password?
              </Link>
            </div>

            <div className="mt-8 space-y-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#467c6d] py-3 text-[16px] font-semibold text-white shadow-sm transition duration-200 hover:bg-[#39665a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Signing in…' : 'Login'}
              </button>

              <p className="text-center text-[14px] font-medium text-gray-500">
                Don&apos;t Have An Account?{' '}
                <Link to="/register" className="ml-1 font-bold text-[#467c6d] hover:underline">
                  Sign Up
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="flex w-full items-center justify-center md:col-span-7 lg:justify-end">
          <img
            src={loginImage}
            alt=""
            className="h-auto w-full max-w-[500px] object-contain lg:max-w-[560px]"
          />
        </div>
      </div>
    </div>
  );
}