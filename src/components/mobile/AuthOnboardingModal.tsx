import React, { useState } from 'react';
import { Check, Lock, Mail, Phone, ShieldCheck, Smartphone, User, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const INTEREST_OPTIONS = ['Travel', 'Food', 'Dance', 'Tech', 'Music', 'Comedy', 'Fitness', 'Fashion'];

export const AuthOnboardingModal: React.FC = () => {
  const { showAuthModal, setShowAuthModal, signInDemo, signUpDemo, users, showToast } = useApp();

  const [mode, setMode] = useState<'login' | 'signup' | 'otp' | 'forgot'>('login');
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('aarav@zestreel.in');
  const [password, setPassword] = useState('••••••••');
  const [phone, setPhone] = useState('+91 98201 44510');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Travel', 'Food', 'Music']);

  if (!showAuthModal) return null;

  const cleanUser = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
  const usernameTaken =
    cleanUser.length >= 3 && users.some((u) => u.username.toLowerCase() === cleanUser);
  const usernameValid = cleanUser.length >= 3 && !usernameTaken;

  const toggleInterest = (tag: string) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              {mode === 'login' && 'Sign in to ZestReel'}
              {mode === 'signup' && (step === 1 ? 'Create your account' : 'Choose your interests')}
              {mode === 'otp' && 'Phone OTP Verification'}
              {mode === 'forgot' && 'Reset Password'}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Email, Phone OTP, or Google authentication
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAuthModal(false)}
            aria-label="Close authentication modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Method Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setStep(1);
            }}
            className={`py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              mode === 'login'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Email
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('otp');
              setStep(1);
            }}
            className={`py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              mode === 'otp'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Phone OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setStep(1);
            }}
            className={`py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              mode === 'signup'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Sign Up
          </button>
        </div>

        {mode === 'login' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-950 dark:text-zinc-50"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-xs font-medium text-rose-600 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-950 dark:text-zinc-50"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => signInDemo(email)}
              className="w-full h-12 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => {
                signInDemo('google-user@zestreel.in');
              }}
              className="w-full h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Smartphone className="w-4 h-4" />
              Continue with Google
            </button>
          </div>
        )}

        {mode === 'otp' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm tabular-nums text-zinc-950 dark:text-zinc-50"
                />
              </div>
            </div>
            {otpSent && (
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  6-Digit OTP (Use 123456 for demo)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm font-mono tracking-widest text-zinc-950 dark:text-zinc-50"
                />
              </div>
            )}
            {!otpSent ? (
              <button
                type="button"
                onClick={() => {
                  setOtpSent(true);
                  setOtp('123456');
                  showToast('OTP sent to ' + phone);
                }}
                className="w-full h-12 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
              >
                Send OTP
              </button>
            ) : (
              <button
                type="button"
                onClick={() => signInDemo()}
                className="w-full h-12 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
              >
                Verify & Continue
              </button>
            )}
          </div>
        )}

        {mode === 'forgot' && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              Enter your account email and we will send a password recovery link.
            </p>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-950 dark:text-zinc-50"
            />
            <button
              type="button"
              onClick={() => {
                showToast('Password reset link sent to ' + email);
                setMode('login');
              }}
              className="w-full h-12 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-sm font-semibold"
            >
              Send Reset Link
            </button>
          </div>
        )}

        {mode === 'signup' && step === 1 && (
          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Priya Nair"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-950 dark:text-zinc-50"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Unique Username
                </label>
                {cleanUser.length >= 3 && (
                  <span
                    className={`text-xs font-medium ${
                      usernameValid ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {usernameValid ? 'Available' : 'Already taken'}
                  </span>
                )}
              </div>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="priya_creates"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-950 dark:text-zinc-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Email
              </label>
              <input
                type="email"
                placeholder="priya@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-950 dark:text-zinc-50"
              />
            </div>

            <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={ageConfirmed}
                onChange={(e) => setAgeConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-rose-600"
              />
              <span className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                I confirm that I am at least 18 years old and agree to the Community Safety Guidelines & Terms.
              </span>
            </label>

            <button
              type="button"
              disabled={!usernameValid || !ageConfirmed || !fullName.trim()}
              onClick={() => setStep(2)}
              className="w-full h-12 rounded-xl bg-rose-600 disabled:opacity-40 text-white text-sm font-semibold transition-opacity"
            >
              Next: Pick Interests
            </button>
          </div>
        )}

        {mode === 'signup' && step === 2 && (
          <div className="space-y-4">
            <p className="text-xs text-zinc-600 dark:text-zinc-300">
              Select 3 or more topics to personalize your For You feed:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {INTEREST_OPTIONS.map((topic) => {
                const active = selectedInterests.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleInterest(topic)}
                    className={`h-11 px-3 rounded-xl border text-sm font-medium flex items-center justify-between transition-colors ${
                      active
                        ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span>{topic}</span>
                    {active && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="h-12 px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() =>
                  signUpDemo({
                    username: cleanUser,
                    fullName,
                    email,
                    interests: selectedInterests,
                    ageConfirmed,
                  })
                }
                className="flex-1 h-12 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                Finish Onboarding
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
