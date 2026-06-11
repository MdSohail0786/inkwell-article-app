/**
 * Truncate text to a maximum length, appending ellipsis if needed.
 */
export const truncate = (text, maxLength = 160) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trimEnd() + '…';
};

/**
 * Format a date string into a human-readable form.
 */
export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return '';
  const defaults = { month: 'short', day: 'numeric', year: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-US', { ...defaults, ...options });
};

/**
 * Format a date as a relative string (e.g. "3 days ago").
 */
export const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now - date) / 1000);

  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const { label, seconds: s } of intervals) {
    const count = Math.floor(seconds / s);
    if (count >= 1) {
      return `${count} ${label}${count !== 1 ? 's' : ''} ago`;
    }
  }

  return 'just now';
};

/**
 * Extract a plain-text preview from potentially HTML content.
 * Used to strip highlight <mark> tags for plain display.
 */
export const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, '');
};

/**
 * Count approximate reading time for an article.
 * @param {string} content - Article text
 * @returns {string} e.g. "3 min read"
 */
export const readingTime = (content) => {
  if (!content) return '1 min read';
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200)); // ~200 wpm
  return `${minutes} min read`;
};

/**
 * Extract error message from Axios error object.
 */
export const getErrorMessage = (error) => {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    'An unexpected error occurred.'
  );
};
