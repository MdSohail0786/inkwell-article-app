const Article = require('../models/Article.model');
const User = require('../models/User.model');
const { indexArticle, softDeleteArticle, searchArticles } = require('../services/elasticsearch.service');
const { getCachedSummary, cacheSummary, invalidateSummaryCache } = require('../services/cache.service');
const { generateSummary } = require('../services/gemini.service');

// ─── GET /api/articles ────────────────────────────────────────────────────────
/**
 * Fetch articles with pagination.
 * - Admin: all articles
 * - User: own articles only
 */
const getArticles = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 10);
    const skip = (page - 1) * limit;

    // Build query based on role
    const query = req.user.role === 'admin' ? {} : { authorId: req.user._id };

    const [articles, total] = await Promise.all([
      Article.find(query)
        .populate('authorId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Article.countDocuments(query),
    ]);

    res.json({
      articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/articles/:id ────────────────────────────────────────────────────
/**
 * Get a single article by ID.
 * Users can only view their own articles; admins can view any.
 */
const getArticle = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.id).populate('authorId', 'name email');

    if (!article) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    // Non-admins can only see their own articles
    if (req.user.role !== 'admin' && article.authorId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    res.json({ article });
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/articles ───────────────────────────────────────────────────────
/**
 * Create a new article.
 * Indexes the article in Elasticsearch after creation.
 */
const createArticle = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    const article = await Article.create({
      title,
      content,
      authorId: req.user._id,
    });

    // Populate author info for the response
    await article.populate('authorId', 'name email');

    // Index in Elasticsearch asynchronously (don't block response)
    indexArticle({
      ...article.toObject(),
      authorName: req.user.name,
    }).catch(console.warn);

    res.status(201).json({ message: 'Article created.', article });
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/articles/:id ────────────────────────────────────────────────────
/**
 * Update an article.
 * Only the author can update their own article.
 * Invalidates Redis summary cache and re-indexes in ES.
 */
const updateArticle = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    if (article.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only edit your own articles.' });
    }

    const { title, content } = req.body;
    const contentChanged = content && content !== article.content;

    // Apply updates
    if (title) article.title = title;
    if (content) article.content = content;
    await article.save();

    await article.populate('authorId', 'name email');

    // Invalidate summary cache if content changed
    if (contentChanged) {
      await invalidateSummaryCache(article._id.toString());
    }

    // Re-index in Elasticsearch
    indexArticle({
      ...article.toObject(),
      authorName: req.user.name,
    }).catch(console.warn);

    res.json({ message: 'Article updated.', article });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/articles/:id ─────────────────────────────────────────────────
/**
 * Delete an article from MongoDB.
 * Soft-deletes in Elasticsearch (marks isDeleted=true, never removes).
 * Clears Redis summary cache.
 */
const deleteArticle = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    if (article.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only delete your own articles.' });
    }

    await Article.findByIdAndDelete(req.params.id);

    // Soft-delete in ES + clear summary cache (run in parallel)
    await Promise.allSettled([
      softDeleteArticle(req.params.id),
      invalidateSummaryCache(req.params.id),
    ]);

    res.json({ message: 'Article deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/articles/search?q=keyword ──────────────────────────────────────
/**
 * Search articles using Elasticsearch full-text search.
 * Admin: search all articles
 * User: search only their own articles
 */
const searchArticlesHandler = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ error: 'Search query (q) is required.' });
    }

    const authorId = req.user.role === 'admin' ? null : req.user._id.toString();
    const results = await searchArticles(q.trim(), parseInt(page), parseInt(limit), authorId);

    res.json(results);
  } catch (error) {
    // ES not available — fallback to MongoDB text search
    if (error.message.includes('unavailable')) {
      return res.status(503).json({ error: 'Search service is temporarily unavailable.' });
    }
    next(error);
  }
};

// ─── GET /api/articles/:id/summary ───────────────────────────────────────────
/**
 * Generate or retrieve an AI summary for an article.
 *
 * Caching strategy:
 *   1. Check Redis for existing summary → return immediately if found
 *   2. Call Gemini API to generate summary
 *   3. Store in Redis with 7-day TTL
 */
const getSummary = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    // Authorization check
    if (req.user.role !== 'admin' && article.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const articleId = article._id.toString();

    // Step 1: Check Redis cache
    const cached = await getCachedSummary(articleId);
    if (cached) {
      return res.json({ summary: cached, cached: true });
    }

    // Step 2: Generate via Gemini API
    const summary = await generateSummary(article.title, article.content);

    // Step 3: Store in Redis
    await cacheSummary(articleId, summary);

    res.json({ summary, cached: false });
  } catch (error) {
    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ error: 'AI summarization is not configured.' });
    }
    next(error);
  }
};

module.exports = {
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  searchArticlesHandler,
  getSummary,
};
