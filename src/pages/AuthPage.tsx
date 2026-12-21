import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Building2, User, Eye, EyeOff, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import logo from '@/assets/logo.png';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');
const nameSchema = z.string().min(2, 'Name must be at least 2 characters');

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isOwner = searchParams.get('type') === 'owner';
  const redirect = searchParams.get('redirect') || '';

  const { signIn, signUp, user, isConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; name?: string }>({});

  useEffect(() => {
    if (user) {
      if (redirect) {
        navigate(redirect);
      } else if (isOwner) {
        navigate('/list-property');
      } else {
        navigate('/');
      }
    }
  }, [user, navigate, isOwner, redirect]);

  const validate = () => {
    const next: { email?: string; password?: string; name?: string } = {};
    const e = emailSchema.safeParse(email.trim());
    if (!e.success) next.email = e.error.issues[0]?.message;
    const p = passwordSchema.safeParse(password);
    if (!p.success) next.password = p.error.issues[0]?.message;
    if (activeTab === 'signup') {
      const n = nameSchema.safeParse(fullName.trim());
      if (!n.success) next.name = n.error.issues[0]?.message;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (activeTab === 'login') {
        const { error } = await signIn(email.trim(), password);
        if (error) {
          showToast({
            title: 'Sign in failed',
            description:
              error.message === 'Invalid login credentials'
                ? 'Invalid email or password. Please try again.'
                : /banned/i.test(error.message)
                ? 'This account has been deactivated. Please contact support.'
                : error.message,
            variant: 'error',
          });
        } else {
          showToast({
            title: 'Welcome back',
            description: 'Your session is now synced across web and Android.',
            variant: 'success',
          });
        }
      } else {
        const { error } = await signUp(email.trim(), password, fullName.trim());
        if (error) {
          if (error.message.includes('already registered')) {
            showToast({
              title: 'Account already exists',
              description: 'Please sign in with your existing BapusVilla password.',
              variant: 'error',
            });
            setActiveTab('login');
          } else {
            showToast({ title: 'Sign up failed', description: error.message, variant: 'error' });
          }
        } else {
          showToast({
            title: 'Account created',
            description: 'Check your email to confirm, or sign in if verification is disabled.',
            variant: 'success',
          });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78dvh] max-w-md flex-col justify-center px-4 py-10">
      <div className="rounded-3xl border border-[#E5DFD4] bg-white p-6 shadow-sm sm:p-8 dark:border-[#243B32] dark:bg-[#14251F]">
        <div className="flex flex-col items-center text-center">
          <img src={logo} alt="BapusVilla" className="h-14 w-14 rounded-2xl object-contain" />
          <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#5B6963] dark:text-[#9DB0A8]">
            {isOwner ? <Building2 className="h-3.5 w-3.5 text-[#D4653E]" /> : <User className="h-3.5 w-3.5 text-[#D4653E]" />}
            <span>{isOwner ? 'Property Partner Access' : 'Guest Account'}</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
            {activeTab === 'login' ? 'Sign in to BapusVilla' : 'Create your account'}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5B6963] dark:text-[#9DB0A8]">
            Use the same email and password as the website to keep bookings and sessions in sync.
          </p>
        </div>

        {!isConfigured && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/50 dark:text-amber-100">
            Database environment variables are not configured yet. Set `VITE_SUPABASE_URL` and
            `VITE_SUPABASE_PUBLISHABLE_KEY` to enable live sign-in sync.
          </div>
        )}

        {/* Segmented Tabs */}
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-[#F4F0E8] p-1 dark:bg-[#1B3129]">
          {(['login', 'signup'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setErrors({});
              }}
              className={`h-10 rounded-lg text-xs font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-white text-[#172722] shadow-xs dark:bg-[#11201B] dark:text-[#F4EFE6]'
                  : 'text-[#5B6963] dark:text-[#9DB0A8]'
              }`}
            >
              {tab === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {activeTab === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-[#394842] dark:text-[#CBD5D0]">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                autoComplete="name"
                className="mt-1.5 h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-4 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#394842] dark:text-[#CBD5D0]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="mt-1.5 h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-4 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#394842] dark:text-[#CBD5D0]">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                className="h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-4 pr-12 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-lg text-[#5B6963]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D4653E] text-sm font-semibold text-white transition-colors hover:bg-[#B9512D] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {activeTab === 'login' ? 'Signing in...' : 'Creating account...'}
              </>
            ) : activeTab === 'login' ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#5B6963] dark:text-[#9DB0A8]">
          <RefreshCw className="h-3 w-3" />
          <span>Persistent session stays signed in on Android</span>
        </div>
      </div>
    </div>
  );
};
