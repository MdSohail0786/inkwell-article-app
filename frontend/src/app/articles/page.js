'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { FilePlus, FileText } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { articleService } from '../../services/article.service';
import ArticleCard from '../../components/ArticleCard';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import { ArticleSkeleton } from '../../components/Loader';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { AuthProvider } from '../../context/AuthProvider';
import toast from 'react-hot-toast';

function ArticlesContent() {
  const { user } = useAuthStore();
  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchMode, setIsSearchMode] = useState(false);

  // ─── Fetch normal article list ─────────────────────────────────────────────
  const fetchArticles = useCallback(async (currentPage = 1) => {
    setLoading(true);
    try {
      const data = await articleService.getArticles(currentPage, 10);
      setArticles(data.articles || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error('Failed to load articles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSearchMode) fetchArticles(page);
  }, [page, isSearchMode, fetchArticles]);

  // ─── Handle search ─────────────────────────────────────────────────────────
  const handleSearch = useCallback(async (query) => {
    setSearchQuery(query);

    if (!query) {
      setIsSearchMode(false);
      setPage(1);
      return;
    }

    setIsSearchMode(true);
    setSearchLoading(true);
    try {
      const data = await articleService.searchArticles(query, 1, 10);
      setArticles(data.hits || []);
      setPagination({
        total: data.total,
        totalPages: data.totalPages,
        page: data.page,
      });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Search failed.');
    } finally {
      setSearchLoading(false);
    }
  }, []);

  // ─── Delete article ────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!confirm('Delete this article? This cannot be undone.')) return;
    try {
      await articleService.deleteArticle(id);
      toast.success('Article deleted.');
      setArticles((prev) => prev.filter((a) => a._id !== id));
      if (!isSearchMode) fetchArticles(page);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {user?.role === 'admin' ? 'All Articles' : 'My Articles'}
          </h1>
          <p className="text-ink-400 text-sm mt-0.5">
            {pagination ? `${pagination.total} article${pagination.total !== 1 ? 's' : ''}` : ''}
          </p>
        </div>
        {user?.role !== 'admin' && (
          <Link href="/articles/create" className="btn-primary shrink-0">
            <FilePlus className="w-4 h-4" />
            New Article
          </Link>
        )}
      </div>

      {/* Search */}
      <SearchBar
        onSearch={handleSearch}
        placeholder="Search by title or content..."
        isLoading={searchLoading}
      />

      {/* Search mode indicator */}
      {isSearchMode && (
        <div className="text-sm text-ink-400">
          {articles.length > 0 ? (
            <span>
              Found <span className="text-amber-400 font-medium">{pagination?.total}</span> results for{' '}
              <span className="text-ink-200">&quot;{searchQuery}&quot;</span>
            </span>
          ) : (
            <span>No results for &quot;{searchQuery}&quot;</span>
          )}
        </div>
      )}

      {/* Articles grid */}
      {loading || searchLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <ArticleSkeleton key={i} />)}
        </div>
      ) : articles.length === 0 ? (
        <div className="card p-16 text-center">
          <FileText className="w-12 h-12 text-ink-700 mx-auto mb-4" />
          <p className="text-ink-300 font-medium mb-1">
            {isSearchMode ? 'No results found' : 'No articles yet'}
          </p>
          <p className="text-ink-500 text-sm mb-5">
            {isSearchMode
              ? 'Try a different search term.'
              : 'Start writing your first article.'}
          </p>
          {!isSearchMode && user?.role !== 'admin' && (
            <Link href="/articles/create" className="btn-primary inline-flex">
              <FilePlus className="w-4 h-4" />
              Write Article
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <ArticleCard
              key={article._id}
              article={article}
              onDelete={handleDelete}
              searchMode={isSearchMode}
            />
          ))}
        </div>
      )}

      {/* Pagination (hidden in search mode) */}
      {!isSearchMode && pagination && (
        <Pagination
          page={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}

export default function ArticlesPage() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-ink-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-8">
            <Sidebar />
            <main className="flex-1 min-w-0">
              <ArticlesContent />
            </main>
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
