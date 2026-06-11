'use client';

import Link from 'next/link';
import { Clock, User, ArrowRight, Edit, Trash2 } from 'lucide-react';
import useAuthStore from '../store/authStore';

/**
 * Render a short preview of article content.
 * Strips HTML tags from highlighted content.
 */
function getPreview(content, highlight) {
  if (highlight?.content?.[0]) {
    // Return highlighted fragment (HTML safe — rendered with dangerouslySetInnerHTML)
    return { text: highlight.content[0], isHighlight: true };
  }
  // Plain text preview, truncated
  const plain = content?.replace(/<[^>]+>/g, '') || '';
  return { text: plain.substring(0, 160) + (plain.length > 160 ? '...' : ''), isHighlight: false };
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ArticleCard({ article, onDelete, searchMode = false }) {
  const { user } = useAuthStore();
  const isOwner = user?._id === (article.authorId?._id || article.authorId);
  const preview = getPreview(article.content, article.highlight);

  // Title: use highlighted version if in search mode
  const titleContent = searchMode && article.highlight?.title?.[0]
    ? article.highlight.title[0]
    : article.title;

  return (
    <div className="card p-5 flex flex-col gap-3 hover:border-ink-700 transition-all duration-200 group animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <Link href={`/articles/${article._id}`} className="flex-1 min-w-0">
          <h3
            className="font-semibold text-ink-100 group-hover:text-amber-400 transition-colors text-base leading-snug line-clamp-2"
            dangerouslySetInnerHTML={{ __html: titleContent }}
          />
        </Link>

        {/* Actions (only owner or admin) */}
        {(isOwner || user?.role === 'admin') && onDelete && (
          <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            {isOwner && (
              <Link
                href={`/articles/${article._id}/edit`}
                className="p-1.5 rounded-md text-ink-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
                title="Edit"
                onClick={(e) => e.stopPropagation()}
              >
                <Edit className="w-3.5 h-3.5" />
              </Link>
            )}
            {isOwner && (
              <button
                onClick={(e) => { e.preventDefault(); onDelete(article._id); }}
                className="p-1.5 rounded-md text-ink-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Preview */}
      <p
        className="text-ink-400 text-sm leading-relaxed line-clamp-2"
        dangerouslySetInnerHTML={{ __html: preview.text }}
      />

      {/* Footer */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3 text-xs text-ink-500">
          {article.authorId?.name && (
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {article.authorId.name}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDate(article.createdAt)}
          </span>
        </div>

        <Link
          href={`/articles/${article._id}`}
          className="flex items-center gap-1 text-xs text-ink-500 hover:text-amber-400 transition-colors"
        >
          Read
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
