import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, LogOut, Shield, X } from 'lucide-react';
import { apiUrl } from '../lib/apiBase';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  familyCode: string;
  language?: string;
  updatedAt?: string;
}

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
  user: AuthUser | null;
  onAuthSuccess: (token: string, user: AuthUser) => void;
  onSignOut: () => void;
  syncStatus?: string;
}

export const AuthDialog: React.FC<AuthDialogProps> = ({
  open,
  onClose,
  user,
  onAuthSuccess,
  onSignOut,
  syncStatus,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!isSupabaseConfigured || !supabase) {
      setError('Google Sign-In needs VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY connected to a Supabase project. You can use email sign-in below right now.');
      return;
    }
    setGoogleLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (oauthError) setError(oauthError.message);
    } catch {
      setError('Could not start Google Sign-In right now.');
    } finally {
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    setError(null);
  }, [mode, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const resp = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'register'
            ? { email: email.trim(), password, displayName: displayName.trim() }
            : { email: email.trim(), password }
        ),
      });
      const data = await resp.json();
      if (!resp.ok || !data.token || !data.user) {
        setError(data.error || 'Could not complete request.');
      } else {
        onAuthSuccess(data.token, data.user);
        setPassword('');
        onClose();
      }
    } catch {
      setError('Backend server is unreachable. You can continue using ClearAlert as a guest.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="clear-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="auth-dialog-title"
    >
      <div className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="auth-dialog-title" className="text-[18px] font-semibold text-[#FAFAFA]">
              {user ? 'ClearAlert Account' : 'Sign in to ClearAlert'}
            </h2>
            <p className="text-[12.5px] text-[#71717A] mt-0.5">
              {user
                ? 'Your household profile, supplies, and family room sync across devices.'
                : 'Optional: emergency warnings always remain accessible without an account.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account dialog"
            className="h-8 w-8 rounded-lg border border-white/[0.10] flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#161618] p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#2DD4BF] text-[12.5px] font-medium">
                <CheckCircle2 className="h-4 w-4" />
                Signed in
              </div>
              <div className="text-[16px] font-semibold text-[#FAFAFA]">{user.displayName}</div>
              <div className="font-mono-data text-[12.5px] text-[#A1A1AA]">{user.email}</div>
              <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[12px]">
                <span className="text-[#71717A]">Household Family Code</span>
                <span className="font-mono-data font-semibold text-[#FAFAFA]">{user.familyCode}</span>
              </div>
              {syncStatus && (
                <div className="text-[11.5px] text-[#71717A]">{syncStatus}</div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 text-[13px] font-medium text-[#FCA5A5] hover:bg-[#EF4444]/15 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-[#161618] px-4 text-[13px] font-medium text-[#FAFAFA] hover:border-white/[0.26] hover:bg-[#1C1C1F] cursor-pointer disabled:opacity-50"
            >
              <span className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#09090B]">
                G
              </span>
              {googleLoading ? 'Opening Google...' : 'Continue with Google'}
            </button>

            <div className="flex items-center gap-3 text-[11px] text-[#71717A]">
              <div className="h-px flex-1 bg-white/[0.08]" />
              <span>or with email</span>
              <div className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <div className="grid grid-cols-2 rounded-xl border border-white/[0.08] bg-[#09090B] p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-lg py-2 text-[13px] font-medium cursor-pointer transition-colors ${
                  mode === 'login' ? 'bg-[#FAFAFA] text-[#09090B]' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-lg py-2 text-[13px] font-medium cursor-pointer transition-colors ${
                  mode === 'register' ? 'bg-[#FAFAFA] text-[#09090B]' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                Create account
              </button>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">Display name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="w-full h-10 rounded-xl border border-white/[0.08] bg-[#09090B] px-3.5 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A]"
                />
              </div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">Email</label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 rounded-xl border border-white/[0.08] bg-[#09090B] px-3.5 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">
                Password {mode === 'register' ? '(min 8 characters)' : ''}
              </label>
              <input
                type="password"
                required
                minLength={mode === 'register' ? 8 : 1}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 rounded-xl border border-white/[0.08] bg-[#09090B] px-3.5 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A]"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-3 text-[12.5px] text-[#FCA5A5]">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#71717A]">
                <Shield className="h-3.5 w-3.5" />
                Passwords hashed with scrypt
              </span>
              <button
                type="submit"
                disabled={loading}
                className="h-10 rounded-xl bg-[#FAFAFA] px-5 text-[13px] font-semibold text-[#09090B] hover:bg-white cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Working...' : mode === 'register' ? 'Create account' : 'Sign in'}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
};
