import { useState, useEffect, useCallback } from 'react';
import { articleService } from '../services/article.service';
import toast from 'react-hot-toast';

/**
 * Hook for paginated article list with search support.
 * Handles loading, error, pagination, and search state.
 */
export function useArticles(initialPage = 1, pageSize = 10) {
  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialPage);

  const fetchArticles = useCallback(async (currentPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const data = await articleService.getArticles(currentPage, pageSize);
      setArticles(data.articles || []);
      setPagination(data.pagination);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to load articles.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchArticles(page);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const deleteArticle = async (id) => {
    try {
      await articleService.deleteArticle(id);
      setArticles((prev) => prev.filter((a) => a._id !== id));
      toast.success('Article deleted.');
      // Refresh if we've emptied the page
      if (articles.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchArticles(page);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed.');
    }
  };

  return {
    articles,
    pagination,
    loading,
    error,
    page,
    setPage,
    refetch: fetchArticles,
    deleteArticle,
  };
}

/**
 * Hook for fetching a single article.
 */
export function useArticle(id) {
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetch = async () => {
      setLoading(true);
      try {
        const data = await articleService.getArticle(id);
        setArticle(data.article);
      } catch (err) {
        setError(err.response?.data?.error || 'Article not found.');
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [id]);

  return { article, loading, error };
}
