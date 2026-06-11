'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { ArrowLeft, FilePlus, Eye } from 'lucide-react';
import { articleService } from '../../../services/article.service';
import Navbar from '../../../components/Navbar';
import Sidebar from '../../../components/Sidebar';
import { AuthProvider } from '../../../context/AuthProvider';
import { Loader } from '../../../components/Loader';
import toast from 'react-hot-toast';

function CreateArticleContent() {
  const router = useRouter();
  const [preview, setPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const watchedTitle = watch('title', '');
  const watchedContent = watch('content', '');

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const result = await articleService.createArticle(data);
      toast.success('Article published!');
      router.push(`/articles/${result.article._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create article.');
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/articles" className="btn-ghost p-2">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <h1 className="page-title">New Article</h1>
          <p className="text-ink-400 text-sm mt-0.5">Write and publish a new article</p>
        </div>
        {/* Preview toggle */}
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="btn-secondary text-sm"
        >
          <Eye className="w-4 h-4" />
          {preview ? 'Edit' : 'Preview'}
        </button>
      </div>

      {preview ? (
        /* ── Preview Mode ── */
        <div className="card p-8 animate-fade-in">
          {watchedTitle ? (
            <h2 className="text-2xl font-bold text-ink-50 mb-6 leading-tight">{watchedTitle}</h2>
          ) : (
            <p className="text-ink-600 italic mb-6">No title yet…</p>
          )}
          <div className="divider mb-6" />
          {watchedContent ? (
            <div className="prose-content text-ink-300 leading-relaxed whitespace-pre-wrap text-sm">
              {watchedContent}
            </div>
          ) : (
            <p className="text-ink-600 italic">No content yet…</p>
          )}
        </div>
      ) : (
        /* ── Edit Mode ── */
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
              placeholder="Enter article title..."
              autoFocus
            />
            <div className="flex items-center justify-between mt-1">
              {errors.title ? (
                <p className="error-text">{errors.title.message}</p>
              ) : (
                <span />
              )}
              <span className="text-xs text-ink-600">
                {watchedTitle.length}/200
              </span>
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
              placeholder="Start writing your article..."
            />
            <div className="flex items-center justify-between mt-1">
              {errors.content ? (
                <p className="error-text">{errors.content.message}</p>
              ) : (
                <span />
              )}
              <span className="text-xs text-ink-600">
                {watchedContent.length} chars
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 justify-end">
            <Link href="/articles" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <Loader size="sm" />
              ) : (
                <>
                  <FilePlus className="w-4 h-4" />
                  Publish Article
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function CreateArticlePage() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-ink-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-8">
            <Sidebar />
            <main className="flex-1 min-w-0">
              <CreateArticleContent />
            </main>
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
