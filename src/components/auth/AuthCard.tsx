'use client';

import { useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginSchema, registerSchema, RegisterSchema } from '@/lib/validator';
import { useLogin, useRegister } from '@/hooks/useAuth';
import type { FieldError } from 'react-hook-form';

type AuthMode = 'login' | 'register';

const ANIM_STYLES = `
@keyframes field-shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
  20%, 40%, 60%, 80% { transform: translateX(4px); }
}
@keyframes float-a { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(60px,-40px) scale(1.1)} }
@keyframes float-b { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-50px,50px) scale(0.9)} }
@keyframes float-c { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(40px,30px) scale(1.15)} }
@keyframes sweep { 0%{stroke-dashoffset:600} 100%{stroke-dashoffset:0} }
@keyframes sweep-reverse { 0%{stroke-dashoffset:0} 100%{stroke-dashoffset:-600} }
@keyframes star-fall {
  0%   { transform: translateY(0) scale(1);   opacity: 0; }
  10%  { opacity: 1; }
  90%  { opacity: 1; }
  100% { transform: translateY(100vh) scale(0.3); opacity: 0; }
}
@keyframes star-twinkle {
  0%, 100% { opacity: 0.2; }
  50%      { opacity: 1; }
}
`;

const STARS = [
  { left: '3%',  size: 2,   dur: 7,   delay: 0,    twinkle: 1.5 },
  { left: '7%',  size: 1.5, dur: 9,   delay: 1.2,  twinkle: 2 },
  { left: '10%', size: 2.5, dur: 6,   delay: 0.5,  twinkle: 1.8 },
  { left: '14%', size: 1,   dur: 11,  delay: 2.5,  twinkle: 2.2 },
  { left: '17%', size: 2,   dur: 8,   delay: 0.8,  twinkle: 1.6 },
  { left: '21%', size: 1.5, dur: 10,  delay: 3,    twinkle: 2.5 },
  { left: '24%', size: 2,   dur: 7.5, delay: 1.5,  twinkle: 1.3 },
  { left: '27%', size: 1,   dur: 9.5, delay: 0.3,  twinkle: 2 },
  { left: '30%', size: 2.5, dur: 6.5, delay: 2,    twinkle: 1.7 },
  { left: '33%', size: 1.5, dur: 11.5,delay: 3.5,  twinkle: 2.3 },
  { left: '36%', size: 2,   dur: 8.5, delay: 1,    twinkle: 1.4 },
  { left: '39%', size: 1,   dur: 10.5,delay: 0.7,  twinkle: 2.1 },
  { left: '42%', size: 2,   dur: 7.2, delay: 2.8,  twinkle: 1.9 },
  { left: '45%', size: 1,   dur: 12,  delay: 4,    twinkle: 2.4 },
  { left: '48%', size: 1.5, dur: 8,   delay: 3.2,  twinkle: 1.2 },
  { left: '51%', size: 2,   dur: 9,   delay: 1.8,  twinkle: 2.6 },
  { left: '54%', size: 1,   dur: 10,  delay: 4.5,  twinkle: 1.1 },
  { left: '57%', size: 1.5, dur: 7,   delay: 0.2,  twinkle: 2.8 },
  { left: '60%', size: 2.5, dur: 6,   delay: 1.4,  twinkle: 1.5 },
  { left: '63%', size: 1,   dur: 11,  delay: 3.8,  twinkle: 2 },
  { left: '66%', size: 2,   dur: 8,   delay: 0.6,  twinkle: 1.8 },
  { left: '69%', size: 1.5, dur: 9.5, delay: 2.2,  twinkle: 2.2 },
  { left: '72%', size: 2,   dur: 7,   delay: 4.2,  twinkle: 1.6 },
  { left: '75%', size: 1,   dur: 10,  delay: 0.9,  twinkle: 2.5 },
  { left: '78%', size: 2.5, dur: 6.5, delay: 3.1,  twinkle: 1.3 },
  { left: '81%', size: 1.5, dur: 11,  delay: 1.7,  twinkle: 2 },
  { left: '84%', size: 2,   dur: 8.5, delay: 0.4,  twinkle: 2.3 },
  { left: '87%', size: 1,   dur: 9,   delay: 2.9,  twinkle: 1.4 },
  { left: '90%', size: 2,   dur: 7.5, delay: 4.8,  twinkle: 2.1 },
  { left: '93%', size: 1.5, dur: 10,  delay: 1.1,  twinkle: 1.9 },
  { left: '96%', size: 2,   dur: 6,   delay: 3.6,  twinkle: 2.4 },
  { left: '5%',  size: 1,   dur: 9,   delay: 5,    twinkle: 1.2 },
  { left: '15%', size: 2,   dur: 7,   delay: 5.5,  twinkle: 2.6 },
  { left: '35%', size: 1.5, dur: 8,   delay: 6,    twinkle: 1.1 },
  { left: '55%', size: 1,   dur: 11,  delay: 5.2,  twinkle: 2.8 },
  { left: '70%', size: 2,   dur: 6.5, delay: 4.6,  twinkle: 1.5 },
  { left: '85%', size: 1.5, dur: 9.5, delay: 5.8,  twinkle: 2 },
  { left: '25%', size: 2.5, dur: 7.5, delay: 6.2,  twinkle: 1.7 },
  { left: '50%', size: 1,   dur: 10,  delay: 5.4,  twinkle: 2.3 },
  { left: '92%', size: 2,   dur: 8,   delay: 6.5,  twinkle: 1.9 },
];

export default function AuthCard({ initialMode = 'login' }: { initialMode?: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ANIM_STYLES }} />
      <div className="min-h-screen flex items-center justify-center bg-[#131314] px-4 relative overflow-hidden">

        {/* Animated gradient orbs */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div style={{
            position:'absolute', top:'10%', left:'15%', width:'min(400px, 80vw)', height:'min(400px, 80vw)',
            borderRadius:'50%', filter:'blur(100px)', opacity:0.18,
            background:'radial-gradient(circle, #8ab4f8, transparent 70%)',
            animation:'float-a 8s ease-in-out infinite',
          }} />
          <div style={{
            position:'absolute', bottom:'5%', right:'10%', width:'min(350px, 70vw)', height:'min(350px, 70vw)',
            borderRadius:'50%', filter:'blur(90px)', opacity:0.15,
            background:'radial-gradient(circle, #c084fc, transparent 70%)',
            animation:'float-b 10s ease-in-out infinite',
          }} />
          <div style={{
            position:'absolute', top:'50%', left:'50%', width:'min(300px, 60vw)', height:'min(300px, 60vw)',
            borderRadius:'50%', filter:'blur(80px)', opacity:0.12,
            background:'radial-gradient(circle, #f472b6, transparent 70%)',
            animation:'float-c 12s ease-in-out infinite',
          }} />
        </div>

        {/* Falling stars */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          {STARS.map((s, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: '-10px',
                left: s.left,
                width: `${s.size}px`,
                height: `${s.size}px`,
                borderRadius: '50%',
                background: 'white',
                boxShadow: `0 0 ${s.size * 4}px ${s.size * 1.5}px rgba(255,255,255,0.5)`,
                animation: `star-fall ${s.dur}s linear ${s.delay}s infinite, star-twinkle ${s.twinkle}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          ))}
        </div>

        {/* Animated curved lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden viewBox="0 0 1200 800" preserveAspectRatio="none">
          <path
            d="M-100,400 C200,200 400,600 700,350 S1100,500 1400,300"
            fill="none" stroke="url(#g1)" strokeWidth="1.5" opacity="0.35"
            strokeDasharray="600" style={{animation:'sweep 6s linear infinite'}}
          />
          <path
            d="M-50,550 C300,350 500,700 800,450 S1200,600 1500,400"
            fill="none" stroke="url(#g2)" strokeWidth="1" opacity="0.28"
            strokeDasharray="600" style={{animation:'sweep-reverse 8s linear infinite'}}
          />
          <path
            d="M-200,300 C100,100 350,500 650,250 S1000,400 1300,200"
            fill="none" stroke="url(#g1)" strokeWidth="1" opacity="0.22"
            strokeDasharray="600" style={{animation:'sweep 10s linear infinite'}}
          />
          <path
            d="M-150,600 C250,450 450,750 750,500 S1150,650 1450,450"
            fill="none" stroke="url(#g2)" strokeWidth="1.2" opacity="0.25"
            strokeDasharray="600" style={{animation:'sweep-reverse 7s linear infinite'}}
          />
          <path
            d="M-80,200 C150,50 380,400 680,180 S1050,350 1350,150"
            fill="none" stroke="url(#g1)" strokeWidth="0.8" opacity="0.2"
            strokeDasharray="600" style={{animation:'sweep 12s linear infinite'}}
          />
          <path
            d="M-120,500 C200,300 420,650 720,400 S1080,550 1400,350"
            fill="none" stroke="url(#g3)" strokeWidth="1" opacity="0.22"
            strokeDasharray="600" style={{animation:'sweep-reverse 9s linear infinite'}}
          />
          <path
            d="M-60,150 C180,0 400,350 700,130 S1000,300 1300,100"
            fill="none" stroke="url(#g3)" strokeWidth="0.8" opacity="0.18"
            strokeDasharray="600" style={{animation:'sweep 11s linear infinite'}}
          />
          <defs>
            <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8ab4f8" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
            <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f472b6" />
              <stop offset="50%" stopColor="#8ab4f8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
            <linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="50%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#8ab4f8" />
            </linearGradient>
          </defs>
        </svg>

        <div className="w-full max-w-4xl relative z-10">
          <div className="bg-[#1e1f20]/80 backdrop-blur-xl border border-[#3c3f43] rounded-3xl overflow-hidden flex flex-col md:flex-row min-h-[min(500px,85vh)] shadow-2xl shadow-black/30">

            {/* Image panel */}
            <div className="relative w-full md:w-[45%] bg-gradient-to-br from-[#1a1c2e] to-[#131314] flex items-center justify-center p-8 md:p-12">
              <div className="absolute inset-0 bg-[url('/auth-illustration.svg')] bg-cover bg-center opacity-60" />
              <div className="relative z-10 text-center md:text-left">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8ab4f8] via-[#c084fc] to-[#f472b6] flex items-center justify-center mb-6">
                  <span className="text-white text-lg font-bold">AI</span>
                </div>
                <h2 className="text-2xl font-semibold text-white mb-3">
                  Rongawi AI
                </h2>
                <p className="text-[#9aa0a6] text-sm leading-relaxed">
                  Asisten cerdas yang membantu Anda menjawab pertanyaan, menulis kode, dan mengeksplorasi ide.
                </p>
              </div>
            </div>

            {/* Form panel */}
            <div className="w-full md:w-[55%] flex flex-col justify-center p-8 md:p-12">
              <div className="relative overflow-hidden">
                <div
                  className="transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
                  style={{
                    transform: mode === 'login' ? 'translateX(0)' : 'translateX(-100%)',
                  }}
                >
                  <div className="flex">
                    <div className={`w-full flex-shrink-0 ${mode !== 'login' ? 'pointer-events-none' : ''}`}>
                      <LoginForm onSwitch={() => setMode('register')} />
                    </div>
                    <div className={`w-full flex-shrink-0 ml-0 ${mode !== 'register' ? 'pointer-events-none' : ''}`}>
                      <RegisterForm onSwitch={() => setMode('login')} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function FieldGroup({ name, label, hint, error, shakeKey, children }: {
  name: string;
  label: string;
  hint: string;
  error?: FieldError;
  shakeKey: number;
  children: React.ReactNode;
}) {
  const errorMsg = error?.message;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-[#e3e3e3] mb-1.5">{label}</label>
      <div
        key={shakeKey}
        style={errorMsg ? { animation: 'field-shake 0.5s ease-in-out' } : undefined}
      >
        {children}
      </div>
      {errorMsg ? (
        <p className="text-xs text-red-400 mt-1.5 px-1 flex items-center gap-1">
          <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
          {errorMsg}
        </p>
      ) : (
        <p className="text-xs text-[#6b7280] mt-1.5 px-1">{hint}</p>
      )}
    </div>
  );
}

function useShake() {
  const [key, setKey] = useState(0);
  const trigger = useCallback(() => setKey(k => k + 1), []);
  return { shakeKey: key, trigger };
}

function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const { mutate: login, isPending, isError } = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'demo@rongawi.ai', password: 'password' },
  });
  const { shakeKey, trigger } = useShake();

  return (
    <div className="w-full max-w-sm mx-auto">
      <h1 className="text-2xl font-medium text-[#e3e3e3] mb-1">Selamat datang</h1>
      <p className="text-sm text-[#9aa0a6] mb-8">Masuk ke Rongawi AI</p>

      <form noValidate onSubmit={handleSubmit(data => login(data), () => trigger())} className="space-y-4">
        <FieldGroup name="email" label="Email" hint="Masukkan alamat email Anda" error={errors.email} shakeKey={shakeKey}>
          <input
            {...register('email')}
            id="email"
            type="email"
            placeholder="contoh@email.com"
            className="w-full bg-[#131314] border border-[#3c3f43] rounded-xl px-4 py-3 text-sm text-[#e3e3e3] placeholder:text-[#6b7280] outline-none focus:border-[#8ab4f8]/60 transition-colors"
          />
        </FieldGroup>

        <FieldGroup name="password" label="Password" hint="Minimal 6 karakter" error={errors.password} shakeKey={shakeKey}>
          <input
            {...register('password')}
            id="password"
            type="password"
            placeholder="Masukkan password"
            className="w-full bg-[#131314] border border-[#3c3f43] rounded-xl px-4 py-3 text-sm text-[#e3e3e3] placeholder:text-[#6b7280] outline-none focus:border-[#8ab4f8]/60 transition-colors"
          />
        </FieldGroup>

        {isError && (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2.5">
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
            Email atau password yang Anda masukkan salah
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#8ab4f8] hover:bg-[#aecbfa] disabled:bg-[#8ab4f8]/50 text-[#131314] font-medium py-3 rounded-xl text-sm transition-colors cursor-pointer disabled:cursor-not-allowed mt-2"
        >
          {isPending ? 'Masuk...' : 'Masuk'}
        </button>
      </form>

      <p className="text-center text-sm text-[#9aa0a6] mt-6">
        Belum punya akun?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="text-[#8ab4f8] hover:text-[#aecbfa] transition-colors cursor-pointer"
        >
          Daftar
        </button>
      </p>
    </div>
  );
}

function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const { mutate: registerUser, isPending, isError } = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
  });
  const { shakeKey, trigger } = useShake();

  return (
    <div className="w-full max-w-sm mx-auto">
      <h1 className="text-2xl font-medium text-[#e3e3e3] mb-1">Buat akun</h1>
      <p className="text-sm text-[#9aa0a6] mb-8">Mulai gunakan Rongawi AI</p>

      <form
        noValidate
        onSubmit={handleSubmit(({ email, password }) => registerUser({ email, password }), () => trigger())}
        className="space-y-4"
      >
        <FieldGroup name="reg-email" label="Email" hint="Masukkan alamat email Anda" error={errors.email} shakeKey={shakeKey}>
          <input
            {...register('email')}
            id="reg-email"
            type="email"
            placeholder="contoh@email.com"
            className="w-full bg-[#131314] border border-[#3c3f43] rounded-xl px-4 py-3 text-sm text-[#e3e3e3] placeholder:text-[#6b7280] outline-none focus:border-[#8ab4f8]/60 transition-colors"
          />
        </FieldGroup>

        <FieldGroup name="reg-password" label="Password" hint="Minimal 6 karakter" error={errors.password} shakeKey={shakeKey}>
          <input
            {...register('password')}
            id="reg-password"
            type="password"
            placeholder="Buat password baru"
            className="w-full bg-[#131314] border border-[#3c3f43] rounded-xl px-4 py-3 text-sm text-[#e3e3e3] placeholder:text-[#6b7280] outline-none focus:border-[#8ab4f8]/60 transition-colors"
          />
        </FieldGroup>

        <FieldGroup name="reg-confirmPassword" label="Konfirmasi Password" hint="Ulangi password yang sama" error={errors.confirmPassword} shakeKey={shakeKey}>
          <input
            {...register('confirmPassword')}
            id="reg-confirmPassword"
            type="password"
            placeholder="Ulangi password"
            className="w-full bg-[#131314] border border-[#3c3f43] rounded-xl px-4 py-3 text-sm text-[#e3e3e3] placeholder:text-[#6b7280] outline-none focus:border-[#8ab4f8]/60 transition-colors"
          />
        </FieldGroup>

        {isError && (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2.5">
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
            Gagal mendaftar, silakan coba lagi
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#8ab4f8] hover:bg-[#aecbfa] disabled:bg-[#8ab4f8]/50 text-[#131314] font-medium py-3 rounded-xl text-sm transition-colors cursor-pointer disabled:cursor-not-allowed mt-2"
        >
          {isPending ? 'Membuat akun...' : 'Buat Akun'}
        </button>
      </form>

      <p className="text-center text-sm text-[#9aa0a6] mt-6">
        Sudah punya akun?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="text-[#8ab4f8] hover:text-[#aecbfa] transition-colors cursor-pointer"
        >
          Masuk
        </button>
      </p>
    </div>
  );
}
