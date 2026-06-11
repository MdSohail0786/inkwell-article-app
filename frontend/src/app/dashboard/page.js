'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, FilePlus, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { articleService } from '../../services/article.service';
import { ArticleSkeleton } from '../../components/Loader';
import ArticleCard from '../../components/ArticleCard';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [recentArticles, setRecentArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await articleService.getArticles(1, 3);
        setRecentArticles(data.articles || []);
        setStats(data.pagination);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome header */}
      <div>
        <h1 className="page-title">
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-ink-400 text-sm mt-1">
          {user?.role === 'admin'
            ? 'You have admin access. View and search all articles.'
            : "Here's an overview of your writing activity."}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
              <FileText className="w-4 h-4 text-amber-500" />
            </div>
            <span className="text-sm text-ink-400 font-medium">
              {user?.role === 'admin' ? 'Total Articles' : 'My Articles'}
            </span>
          </div>
          <p className="text-3xl font-bold text-ink-50">
            {loading ? '—' : stats?.total ?? 0}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-500/25 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <span className="text-sm text-ink-400 font-medium">Pages</span>
          </div>
          <p className="text-3xl font-bold text-ink-50">
            {loading ? '—' : stats?.totalPages ?? 0}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
              <Clock className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="text-sm text-ink-400 font-medium">Role</span>
          </div>
          <p className="text-xl font-bold text-ink-50 capitalize">{user?.role}</p>
        </div>
      </div>

      {/* Quick actions */}
      {user?.role !== 'admin' && (
        <div className="flex gap-3">
          <Link href="/articles/create" className="btn-primary">
            <FilePlus className="w-4 h-4" />
            Write Article
          </Link>
          <Link href="/articles" className="btn-secondary">
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Recent articles */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-ink-200">Recent Articles</h2>
          <Link href="/articles" className="text-sm text-amber-500 hover:text-amber-400 transition-colors flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <ArticleSkeleton key={i} />)}
          </div>
        ) : recentArticles.length === 0 ? (
          <div className="card p-10 text-center">
            <FileText className="w-10 h-10 text-ink-600 mx-auto mb-3" />
            <p className="text-ink-400 text-sm">No articles yet.</p>
            {user?.role !== 'admin' && (
              <Link href="/articles/create" className="btn-primary mt-4 inline-flex">
                Write your first article
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {recentArticles.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
