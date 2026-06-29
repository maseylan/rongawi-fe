'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginSchema } from '@/lib/validator';
import { useLogin } from '@/hooks/useAuth';

export default function LoginPage() {
  const { mutate: login, isPending, isError } = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
  });

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg-base)', padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            width: '60px', height: '60px', borderRadius: '50%', margin: '0 auto 20px',
            background: 'linear-gradient(135deg, #8ab4f8, #c084fc, #f472b6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ color: '#fff', fontSize: '20px', fontWeight: 700 }}>AI</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
            Selamat datang
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
            Masuk ke Rongawi AI
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(data => login(data))}>
          <div style={{ marginBottom: '12px' }}>
            <DarkInput
              {...register('email')}
              type="email"
              placeholder="Email"
              error={errors.email?.message}
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <DarkInput
              {...register('password')}
              type="password"
              placeholder="Password"
              error={errors.password?.message}
            />
          </div>

          {isError && (
            <p style={{ fontSize: '13px', color: '#f87171', textAlign: 'center', marginBottom: '16px' }}>
              Email atau password salah
            </p>
          )}

          <DarkButton type="submit" disabled={isPending} fullWidth>
            {isPending ? 'Masuk...' : 'Masuk'}
          </DarkButton>
        </form>

        <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '24px' }}>
          Belum punya akun?{' '}
          <Link href="/register" style={{ color: 'var(--accent-blue)', textDecoration: 'none' }}
            onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => e.currentTarget.style.textDecoration = 'none'}
          >
            Daftar
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ── Shared sub-components ── */
import React from 'react';

export function DarkInput({ error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <input
        {...props}
        onFocus={e => { setFocused(true); props.onFocus?.(e); }}
        onBlur={e => { setFocused(false); props.onBlur?.(e); }}
        style={{
          width: '100%', padding: '13px 16px', borderRadius: '12px',
          background: 'var(--bg-surface)',
          border: `1px solid ${error ? '#ef4444' : focused ? 'rgba(138,180,248,0.5)' : 'var(--border)'}`,
          color: 'var(--text-primary)', fontSize: '14px', outline: 'none',
          transition: 'border-color 0.2s', fontFamily: 'inherit',
        }}
      />
      {error && <p style={{ fontSize: '12px', color: '#f87171', marginTop: '4px', paddingLeft: '4px' }}>{error}</p>}
      <style>{`input::placeholder { color: var(--text-muted); }`}</style>
    </div>
  );
}

export function DarkButton({ children, fullWidth, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { fullWidth?: boolean }) {
  const [hovered, setHovered] = useState(false);
  const disabled = props.disabled;
  return (
    <button
      {...props}
      onMouseEnter={e => { setHovered(true); props.onMouseEnter?.(e); }}
      onMouseLeave={e => { setHovered(false); props.onMouseLeave?.(e); }}
      style={{
        width: fullWidth ? '100%' : undefined,
        padding: '13px 24px', borderRadius: '12px', border: 'none',
        background: disabled ? 'rgba(138,180,248,0.3)' : hovered ? 'var(--accent-blue-h)' : 'var(--accent-blue)',
        color: '#0f0f0f', fontSize: '14px', fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer', transition: 'background 0.15s',
        fontFamily: 'inherit',
      }}
    >
      {children}
    </button>
  );
}
