'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, RegisterSchema } from '@/lib/validator';
import { useRegister } from '@/hooks/useAuth';

export default function RegisterPage() {
  const { mutate: registerUser, isPending, isError } = useRegister();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema)
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#131314] px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="size-16 rounded-full bg-gradient-to-br from-[#8ab4f8] via-[#c084fc] to-[#f472b6] flex items-center justify-center mx-auto mb-5">
            <span className="text-white text-2xl font-bold">AI</span>
          </div>
          <h1 className="text-2xl font-medium text-[#e3e3e3]">Buat akun</h1>
          <p className="text-sm text-[#9aa0a6] mt-1">Mulai gunakan Rongawi AI</p>
        </div>

        <form
          onSubmit={handleSubmit(({ email, password }) => registerUser({ email, password }))}
          className="space-y-3"
        >
          <div>
            <input
              {...register('email')}
              type="email"
              placeholder="Email"
              className="w-full bg-[#1e1f20] border border-[#3c3f43] rounded-2xl px-4 py-3 text-sm text-[#e3e3e3] placeholder:text-[#6b7280] outline-none focus:border-[#8ab4f8]/60 transition-colors"
            />
            {errors.email && <p className="text-xs text-red-400 mt-1 px-1">{errors.email.message}</p>}
          </div>

          <div>
            <input
              {...register('password')}
              type="password"
              placeholder="Password"
              className="w-full bg-[#1e1f20] border border-[#3c3f43] rounded-2xl px-4 py-3 text-sm text-[#e3e3e3] placeholder:text-[#6b7280] outline-none focus:border-[#8ab4f8]/60 transition-colors"
            />
            {errors.password && <p className="text-xs text-red-400 mt-1 px-1">{errors.password.message}</p>}
          </div>

          <div>
            <input
              {...register('confirmPassword')}
              type="password"
              placeholder="Konfirmasi password"
              className="w-full bg-[#1e1f20] border border-[#3c3f43] rounded-2xl px-4 py-3 text-sm text-[#e3e3e3] placeholder:text-[#6b7280] outline-none focus:border-[#8ab4f8]/60 transition-colors"
            />
            {errors.confirmPassword && <p className="text-xs text-red-400 mt-1 px-1">{errors.confirmPassword.message}</p>}
          </div>

          {isError && (
            <p className="text-xs text-red-400 text-center">Gagal mendaftar, coba lagi</p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-[#8ab4f8] hover:bg-[#aecbfa] disabled:bg-[#8ab4f8]/50 text-[#131314] font-medium py-3 rounded-2xl text-sm transition-colors cursor-pointer disabled:cursor-not-allowed mt-2"
          >
            {isPending ? 'Membuat akun...' : 'Buat Akun'}
          </button>
        </form>

        <p className="text-center text-sm text-[#9aa0a6] mt-6">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-[#8ab4f8] hover:text-[#aecbfa] transition-colors">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}