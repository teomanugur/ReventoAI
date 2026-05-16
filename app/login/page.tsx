'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(
        error.message === 'Invalid login credentials'
          ? 'E-posta veya şifre hatalı'
          : error.message
      );
      setLoading(false);
      return;
    }

    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0a0f',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Inter', sans-serif",
      }}
    >
      {/* Background gradient orbs */}
      <div
        style={{
          position: 'absolute',
          top: '-200px',
          left: '-200px',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(124,92,252,0.15), transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-200px',
          right: '-200px',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(0,212,255,0.10), transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        {/* Logo / Back link */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link
            href="/"
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700,
              fontSize: '1.75rem',
              color: '#e8e8f0',
              textDecoration: 'none',
              letterSpacing: '-0.02em',
            }}
          >
            Revento<span style={{ color: '#7c5cfc' }}>AI</span>
          </Link>
        </div>

        {/* Card */}
        <div
          style={{
            background: '#12121a',
            border: '1px solid #1e1e2e',
            borderRadius: '20px',
            padding: '2.5rem 2rem',
            boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
          }}
        >
          <div style={{ marginBottom: '1.75rem' }}>
            <h1
              style={{
                fontFamily: "'Syne', sans-serif",
                fontWeight: 700,
                fontSize: '1.5rem',
                color: '#e8e8f0',
                marginBottom: '0.5rem',
                letterSpacing: '-0.01em',
              }}
            >
              Tekrar Hoş Geldin
            </h1>
            <p style={{ color: '#9090b0', fontSize: '0.875rem' }}>
              Dashboard&apos;a erişmek için giriş yap.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  color: '#9090b0',
                  fontSize: '0.8125rem',
                  marginBottom: '0.375rem',
                  fontWeight: 500,
                }}
              >
                E-posta
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@email.com"
                style={{
                  width: '100%',
                  background: '#0a0a0f',
                  border: '1px solid #1e1e2e',
                  borderRadius: '10px',
                  padding: '0.75rem 1rem',
                  color: '#e8e8f0',
                  fontSize: '0.9375rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#7c5cfc')}
                onBlur={(e) => (e.target.style.borderColor = '#1e1e2e')}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  color: '#9090b0',
                  fontSize: '0.8125rem',
                  marginBottom: '0.375rem',
                  fontWeight: 500,
                }}
              >
                Şifre
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  background: '#0a0a0f',
                  border: '1px solid #1e1e2e',
                  borderRadius: '10px',
                  padding: '0.75rem 1rem',
                  color: '#e8e8f0',
                  fontSize: '0.9375rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#7c5cfc')}
                onBlur={(e) => (e.target.style.borderColor = '#1e1e2e')}
              />
            </div>

            {error && (
              <div
                style={{
                  background: 'rgba(248,113,113,0.08)',
                  border: '1px solid rgba(248,113,113,0.3)',
                  color: '#f87171',
                  padding: '0.625rem 0.875rem',
                  borderRadius: '10px',
                  fontSize: '0.8125rem',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                background: loading
                  ? 'rgba(124,92,252,0.5)'
                  : 'rgba(124,92,252,0.9)',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                padding: '0.875rem',
                fontSize: '0.9375rem',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: '0.5rem',
                transition: 'background 0.2s',
                boxShadow: loading
                  ? 'none'
                  : '0 0 24px rgba(124,92,252,0.3)',
              }}
              onMouseOver={(e) => {
                if (!loading) e.currentTarget.style.background = 'rgba(124,92,252,1)';
              }}
              onMouseOut={(e) => {
                if (!loading) e.currentTarget.style.background = 'rgba(124,92,252,0.9)';
              }}
            >
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid #1e1e2e',
              textAlign: 'center',
            }}
          >
            <p style={{ color: '#9090b0', fontSize: '0.875rem' }}>
              Hesabın yok mu?{' '}
              <Link
                href="/register"
                style={{
                  color: '#7c5cfc',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Ücretsiz başla →
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p
          style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            color: '#6b6b8a',
            fontSize: '0.75rem',
          }}
        >
          © 2025 ReventoAI — AI destekli müşteri kazanım sistemi
        </p>
      </div>
    </div>
  );
}
