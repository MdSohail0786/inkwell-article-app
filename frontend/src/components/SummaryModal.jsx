'use client';

import { useState } from 'react';
import { X, Sparkles, Zap, AlertCircle } from 'lucide-react';
import { articleService } from '../services/article.service';
import { Loader } from './Loader';
import toast from 'react-hot-toast';

/**
 * Modal that fetches and displays an AI-generated summary.
 * Uses Redis-cached summaries when available.
 */
export default function SummaryModal({ articleId, articleTitle, onClose }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fromCache, setFromCache] = useState(false);

  const generateSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await articleService.getSummary(articleId);
      setSummary(data.summary);
      setFromCache(data.cached);
      if (data.cached) {
        toast('Loaded from cache', { icon: '⚡' });
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to generate summary.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Backdrop
    <div
      className="fixed inset-0 bg-ink-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Modal */}
      <div className="bg-ink-900 border border-ink-700 rounded-2xl w-full max-w-lg shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <h2 className="font-semibold text-ink-100 text-sm">AI Summary</h2>
              <p className="text-xs text-ink-500 mt-0.5 line-clamp-1">{articleTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-ink-500 hover:text-ink-300 transition-colors p-1 rounded-md hover:bg-ink-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {!summary && !loading && !error && (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6 text-amber-500" />
              </div>
              <p className="text-ink-400 text-sm mb-5">
                Generate a concise AI summary of this article using Google Gemini.
              </p>
              <button onClick={generateSummary} className="btn-primary">
                <Sparkles className="w-4 h-4" />
                Generate Summary
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center gap-3 py-8">
              <Loader size="lg" />
              <p className="text-ink-400 text-sm animate-pulse">Generating summary...</p>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-900/40 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-red-300 text-sm font-medium">Generation failed</p>
                <p className="text-red-400/70 text-xs mt-1">{error}</p>
              </div>
            </div>
          )}

          {summary && (
            <div className="space-y-4">
              {/* Cache indicator */}
              {fromCache && (
                <div className="flex items-center gap-1.5 text-xs text-amber-500/70">
                  <Zap className="w-3 h-3" />
                  <span>Served from cache</span>
                </div>
              )}

              {/* Summary text */}
              <div className="bg-ink-950/50 border border-ink-800 rounded-xl p-4">
                <p className="text-ink-200 text-sm leading-relaxed">{summary}</p>
              </div>

              {/* Regenerate */}
              <button
                onClick={generateSummary}
                className="btn-ghost text-xs text-ink-500 w-full justify-center"
              >
                <Sparkles className="w-3 h-3" />
                Regenerate
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
