'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Clock, User, Edit, Trash2,
  Sparkles, AlertCircle, Shield,
} from 'lucide-react';
import { articleService } from '../../../services/article.service';
import useAuthStore from '../../../store/authStore';
import Navbar from '../../../components/Navbar';
import Sidebar from '../../../components/Sidebar';
import SummaryModal from '../../../components/SummaryModal';
import { AuthProvider } from '../../../context/AuthProvider';
import { PageLoader } from '../../../components/Loader';
import toast from 'react-hot-toast';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

function ArticleDetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const data = await articleService.getArticle(id);
        setArticle(data.article);
      } catch (err) {
        setError(err.response?.data?.error || 'Article not found.');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchArticle();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Delete this article permanently?')) return;
    setDeleting(true);
    try {
      await articleService.deleteArticle(id);
      toast.success('Article deleted.');
      router.push('/articles');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed.');
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader />;

  if (error) {
    return (
      <div className="card p-10 text-center animate-fade-in">
        <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="text-ink-300 font-medium mb-1">Failed to load article</p>
        <p className="text-ink-500 text-sm mb-5">{error}</p>
        <Link href="/articles" className="btn-secondary inline-flex">
          <ArrowLeft className="w-4 h-4" />
          Back to articles
        </Link>
      </div>
    );
  }

  if (!article) return null;

  const isOwner = user?._id === (article.authorId?._id || article.authorId?.toString());
  const authorName = article.authorId?.name || 'Unknown';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back nav */}
      <Link href="/articles" className="inline-flex items-center gap-2 text-sm text-ink-400 hover:text-ink-200 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to articles
      </Link>

      {/* Article card */}
      <article className="card p-8 lg:p-10">
        {/* Admin badge */}
        {user?.role === 'admin' && !isOwner && (
          <div className="flex items-center gap-1.5 mb-4 text-xs text-amber-500/70">
            <Shield className="w-3 h-3" />
            Viewing as admin
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl font-bold text-ink-50 leading-tight mb-4">
          {article.title}
        </h1>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-ink-400 pb-6 border-b border-ink-800 mb-8">
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            {authorName}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {formatDate(article.createdAt)}
          </span>
          {article.updatedAt !== article.createdAt && (
            <span className="text-ink-600 text-xs">
              Updated {formatDate(article.updatedAt)}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="text-ink-300 leading-relaxed whitespace-pre-wrap text-base">
          {article.content}
        </div>
      </article>

      {/* Action bar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* AI Summary — available to all who can view */}
        <button
          onClick={() => setShowSummary(true)}
          className="btn-primary"
        >
          <Sparkles className="w-4 h-4" />
          AI Summary
        </button>

        {/* Owner actions */}
        {isOwner && (
          <>
            <Link href={`/articles/${id}/edit`} className="btn-secondary">
              <Edit className="w-4 h-4" />
              Edit Article
            </Link>
            <button
              onClick={handleDelete}
              className="btn-danger"
              disabled={deleting}
            >
              <Trash2 className="w-4 h-4" />
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </>
        )}
      </div>

      {/* Summary Modal */}
      {showSummary && (
        <SummaryModal
          articleId={id}
          articleTitle={article.title}
          onClose={() => setShowSummary(false)}
        />
      )}
    </div>
  );
}

export default function ArticleDetailPage() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-ink-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-8">
            <Sidebar />
            <main className="flex-1 min-w-0">
              <ArticleDetailContent />
            </main>
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
