import api from './api';

export const articleService = {
  /**
   * Fetch paginated articles.
   * Admin: all articles. User: own articles.
   */
  getArticles: async (page = 1, limit = 10) => {
    const response = await api.get('/articles', { params: { page, limit } });
    return response.data;
  },

  /**
   * Fetch a single article by ID.
   */
  getArticle: async (id) => {
    const response = await api.get(`/articles/${id}`);
    return response.data;
  },

  /**
   * Create a new article.
   */
  createArticle: async (data) => {
    const response = await api.post('/articles', data);
    return response.data;
  },

  /**
   * Update an existing article by ID.
   */
  updateArticle: async (id, data) => {
    const response = await api.put(`/articles/${id}`, data);
    return response.data;
  },

  /**
   * Delete an article by ID.
   */
  deleteArticle: async (id) => {
    const response = await api.delete(`/articles/${id}`);
    return response.data;
  },

  /**
   * Full-text search via Elasticsearch.
   * @param {string} query - Search keyword
   * @param {number} page  - Page number
   */
  searchArticles: async (query, page = 1, limit = 10) => {
    const response = await api.get('/articles/search', {
      params: { q: query, page, limit },
    });
    return response.data;
  },

  /**
   * Get or generate AI summary for an article.
   * First checks Redis cache; calls Gemini if not cached.
   */
  getSummary: async (id) => {
    const response = await api.get(`/articles/${id}/summary`);
    return response.data;
  },
};
