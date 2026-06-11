'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PenLine, Sparkles, Search, Shield } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { AuthProvider } from '../context/AuthProvider';

function LandingContent() {
  const router = useRouter();
  const { isAuthenticated, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  const features = [
    {
      icon: PenLine,
      title: 'Write & Publish',
      description: 'Create articles with a clean, distraction-free editor. Full CRUD with ownership controls.',
    },
    {
      icon: Search,
      title: 'Elasticsearch Search',
      description: 'Full-text search across all articles with highlighted results and fuzzy matching.',
    },
    {
      icon: Sparkles,
      title: 'AI Summarization',
      description: 'Generate concise summaries using Google Gemini, cached in Redis for instant retrieval.',
    },
    {
      icon: Shield,
      title: 'Role-Based Access',
      description: 'Admin and User roles with JWT authentication and protected routes.',
    },
  ];

  return (
    <div className="min-h-screen bg-ink-950">
      {/* Background */}
      <div className="fixed inset-0 bg-grain opacity-40 pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent pointer-events-none" />

      {/* Navbar */}
      <header className="relative border-b border-ink-800/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-500">
            <PenLine className="w-5 h-5" />
            <span className="font-bold text-lg tracking-tight">Inkwell</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-ghost text-sm">Sign in</Link>
            <Link href="/signup" className="btn-primary text-sm py-2">Get Started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="relative max-w-6xl mx-auto px-6 pt-24 pb-20 text-center animate-slide-up">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-500 text-xs font-medium mb-8">
          <Sparkles className="w-3 h-3" />
          Powered by Google Gemini + Elasticsearch
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold text-ink-50 leading-tight mb-6 tracking-tight">
          Write. Search.{' '}
          <span className="text-amber-400">Summarize.</span>
        </h1>

        <p className="text-ink-400 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
          A full-stack article platform with AI-powered summaries, full-text search,
          and role-based access control.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/signup" className="btn-primary px-8 py-3 text-base">
            Start Writing Free
          </Link>
          <Link href="/login" className="btn-secondary px-8 py-3 text-base">
            Sign In
          </Link>
        </div>
      </main>

      {/* Features grid */}
      <section className="relative max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="card p-6 hover:border-ink-700 transition-all duration-200 animate-fade-in"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/25 flex items-center justify-center mb-4">
                  <Icon className="w-4 h-4 text-amber-500" />
                </div>
                <h3 className="font-semibold text-ink-100 mb-1.5">{f.title}</h3>
                <p className="text-ink-400 text-sm leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-ink-800 py-6 text-center text-xs text-ink-600">
        Inkwell — Article Writer & AI Summarizer
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <AuthProvider>
      <LandingContent />
    </AuthProvider>
  );
}
