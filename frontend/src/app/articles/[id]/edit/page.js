'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save, Eye, AlertCircle } from 'lucide-react';
import { articleService } from '../../../../services/article.service';
import useAuthStore from '../../../../store/authStore';
import Navbar from '../../../../components/Navbar';
import Sidebar from '../../../../components/Sidebar';
import { AuthProvider } from '../../../../context/AuthProvider';
import { Loader, PageLoader } from '../../../../components/Loader';
import toast from 'react-hot-toast';

function EditArticleContent() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm();

  const watchedTitle = watch('title', '');
  const watchedContent = watch('content', '');

  // Load existing article data into the form
  useEffect(() => {
    const loadArticle = async () => {
      try {
        const data = await articleService.getArticle(id);
        const article = data.article;

        // Authorization: only the author can edit
        const ownerId = article.authorId?._id || article.authorId?.toString();
        if (user && ownerId !== user._id) {
          toast.error('You can only edit your own articles.');
          router.replace('/articles');
          return;
        }

        // Pre-fill the form
        reset({ title: article.title, content: article.content });
      } catch (err) {
        setFetchError(err.response?.data?.error || 'Failed to load article.');
      } finally {
        setLoading(false);
      }
    };

    if (id && user) loadArticle();
  }, [id, user, reset, router]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await articleService.updateArticle(id, data);
      toast.success('Article updated!');
      router.push(`/articles/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed.');
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  if (fetchError) {
    return (
      <div className="card p-10 text-center">
        <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="text-ink-300 font-medium mb-4">{fetchError}</p>
        <Link href="/articles" className="btn-secondary inline-flex">
          <ArrowLeft className="w-4 h-4" />
          Back to articles
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/articles/${id}`} className="btn-ghost p-2">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <h1 className="page-title">Edit Article</h1>
          <p className="text-ink-400 text-sm mt-0.5">Make changes and save</p>
        </div>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="btn-secondary text-sm"
        >
          <Eye className="w-4 h-4" />
          {preview ? 'Edit' : 'Preview'}
        </button>
      </div>

      {/* Unsaved changes badge */}
      {isDirty && (
        <div className="flex items-center gap-2 text-xs text-amber-500/80 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          Unsaved changes
        </div>
      )}

      {preview ? (
        <div className="card p-8 animate-fade-in">
          {watchedTitle ? (
            <h2 className="text-2xl font-bold text-ink-50 mb-6 leading-tight">{watchedTitle}</h2>
          ) : (
            <p className="text-ink-600 italic mb-6">No title…</p>
          )}
          <div className="divider mb-6" />
          <p className="text-ink-300 leading-relaxed whitespace-pre-wrap text-sm">
            {watchedContent || <span className="text-ink-600 italic">No content…</span>}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Title */}
          <div className="card p-6">
            <label className="label text-base font-semibold text-ink-200">Title</label>
            <input
              {...register('title', {
                required: 'Title is required',
                minLength: { value: 3, message: 'Min 3 characters' },
                maxLength: { value: 200, message: 'Max 200 characters' },
              })}
              className="input text-lg font-medium mt-1"
              placeholder="Article title..."
            />
            <div className="flex items-center justify-between mt-1">
              {errors.title ? (
                <p className="error-text">{errors.title.message}</p>
              ) : <span />}
              <span className="text-xs text-ink-600">{watchedTitle.length}/200</span>
            </div>
          </div>

          {/* Content */}
          <div className="card p-6">
            <label className="label text-base font-semibold text-ink-200">Content</label>
            <textarea
              {...register('content', {
                required: 'Content is required',
                minLength: { value: 10, message: 'Min 10 characters' },
              })}
              rows={20}
              className="input mt-1 resize-none font-mono text-sm leading-relaxed"
              placeholder="Article content..."
            />
            {errors.content && <p className="error-text mt-1">{errors.content.message}</p>}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 justify-end">
            <Link href={`/articles/${id}`} className="btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || !isDirty}
            >
              {submitting ? (
                <Loader size="sm" />
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function EditArticlePage() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-ink-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-8">
            <Sidebar />
            <main className="flex-1 min-w-0">
              <EditArticleContent />
            </main>
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
