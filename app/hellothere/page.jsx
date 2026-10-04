"use client";

import { useEffect, useState } from 'react';
import { Shield, Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../src/lib/supabaseClient';

async function sha256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function LoginRoute() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [useSupabase, setUseSupabase] = useState(false);

  useEffect(() => {
    const hasSb = isSupabaseConfigured();
    setUseSupabase(hasSb);

    const checkSession = async () => {
      try {
        if (hasSb && supabase) {
          const { data } = await supabase.auth.getSession();
          if (data?.session) {
            window.location.href = '/welcometocms';
            return;
          }
        }

        // Also check legacy/fallback auth status
        const res = await fetch('/api/auth');
        if (res.ok) {
          const status = await res.json();
          if (status.authenticated) {
            window.location.href = '/welcometocms';
            return;
          }
        }
      } catch (err) {
        console.error('Failed to load auth status:', err);
      } finally {
        setChecking(false);
      }
    };

    checkSession();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAuthError('');
    setBusy(true);

    try {
      if (useSupabase && supabase) {
        // Direct Supabase Auth
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) {
          throw new Error(error.message || 'Invalid Supabase login credentials.');
        }

        if (data?.session) {
          // Establish admin_session cookie for SSR guards
          try {
            await fetch('/api/auth', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'supabase_session',
                accessToken: data.session.access_token,
              }),
            });
          } catch (e) {
            console.error('Session sync error:', e);
          }
          window.location.href = '/welcometocms';
          return;
        }
      } else {
        // Fallback local password login
        const hash = await sha256(password);
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', hash }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invalid credentials.');

        window.location.href = '/welcometocms';
      }
    } catch (error) {
      setAuthError(error.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  if (checking) {
    return (
      <div className="login-screen-bg">
        <div className="login-loader">Loading access gates...</div>
      </div>
    );
  }

  return (
    <div className="login-screen-bg">
      <div className="login-container glass-strong">
        <div className="login-header">
          <div className="shield-icon-wrapper animate-float">
            <Shield size={32} className="shield-svg" />
          </div>
          <h2>Secure Admin Access</h2>
          <p>
            {useSupabase
              ? 'Log in with your Supabase Admin account to access CMS.'
              : 'Provide password key to log in to your dashboard.'}
          </p>
        </div>

        <form className="login-form-fields" onSubmit={handleSubmit}>
          {useSupabase && (
            <div className="input-group">
              <label htmlFor="email">Admin Email</label>
              <div className="password-input-wrapper">
                <input
                  id="email"
                  type="email"
                  className="login-input-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="login-input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                required
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {authError && <div className="login-error-msg">{authError}</div>}

          <button type="submit" className="btn btn-primary login-submit-btn" disabled={busy}>
            {busy ? 'Verifying...' : 'Enter Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
