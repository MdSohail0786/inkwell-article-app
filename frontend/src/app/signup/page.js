'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { PenLine, Mail, Lock, User } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { Loader } from '../../components/Loader';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const router = useRouter();
  const { signup, isLoading, isAuthenticated } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { role: 'user' } });

  useEffect(() => {
    if (isAuthenticated) router.replace('/dashboard');
  }, [isAuthenticated, router]);

  const onSubmit = async (data) => {
    try {
      await signup(data);
      toast.success('Account created! Welcome to Inkwell.');
      router.replace('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Signup failed.');
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-grain opacity-50 pointer-events-none" />

      <div className="w-full max-w-md animate-slide-up relative">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-6 text-amber-500">
            <PenLine className="w-7 h-7" />
            <span className="text-2xl font-bold tracking-tight">Inkwell</span>
          </div>
          <h1 className="text-2xl font-bold text-ink-50 mb-1">Create your account</h1>
          <p className="text-ink-400 text-sm">Start writing and publishing your articles</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none" />
                <input
                  {...register('name', {
                    required: 'Name is required',
                    minLength: { value: 2, message: 'Min 2 characters' },
                  })}
                  className="input pl-10"
                  placeholder="Jane Smith"
                />
              </div>
              {errors.name && <p className="error-text">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none" />
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                  })}
                  className="input pl-10"
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none" />
                <input
                  type="password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Min 6 characters' },
                  })}
                  className="input pl-10"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="error-text">{errors.password.message}</p>}
            </div>

            {/* Role */}
            <div>
              <label className="label">Account type</label>
              <select
                {...register('role')}
                className="input bg-ink-900"
              >
                <option value="user">User — Write & manage my articles</option>
                <option value="admin">Admin — View and search all articles</option>
              </select>
            </div>

            <button type="submit" className="btn-primary w-full py-3" disabled={isLoading}>
              {isLoading ? <Loader size="sm" /> : 'Create account'}
            </button>
          </form>

          <div className="divider my-6" />

          <p className="text-center text-sm text-ink-400">
            Already have an account?{' '}
            <Link href="/login" className="text-amber-500 hover:text-amber-400 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
