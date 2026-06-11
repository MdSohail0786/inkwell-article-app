const { getES } = require('../config/elasticsearch');

const INDEX = 'articles';

/**
 * Index (create or update) an article document in Elasticsearch.
 * Uses the MongoDB _id as the ES document ID to ensure idempotency.
 */
const indexArticle = async (article) => {
  const client = getES();
  if (!client) return; // ES unavailable — skip silently

  try {
    await client.index({
      index: INDEX,
      id: article._id.toString(),
      document: {
        _id: article._id.toString(),
        title: article.title,
        content: article.content,
        authorId: article.authorId.toString(),
        authorName: article.authorName || '',
        isDeleted: false,
        createdAt: article.createdAt,
        updatedAt: article.updatedAt || new Date(),
      },
    });
  } catch (err) {
    console.warn('⚠️  ES index error:', err.message);
  }
};

/**
 * Soft-delete: mark article as isDeleted=true in Elasticsearch.
 * Documents are NEVER physically removed from ES per requirements.
 */
const softDeleteArticle = async (articleId) => {
  const client = getES();
  if (!client) return;

  try {
    await client.update({
      index: INDEX,
      id: articleId.toString(),
      doc: { isDeleted: true, updatedAt: new Date() },
    });
  } catch (err) {
    console.warn('⚠️  ES soft-delete error:', err.message);
  }
};

/**
 * Full-text search on title and content fields.
 * Excludes soft-deleted documents.
 * Returns highlighted snippets for matched terms.
 *
 * @param {string} query - Search keyword
 * @param {number} page  - 1-based page number
 * @param {number} size  - Results per page
 * @param {string|null} authorId - If set, restrict to this author's articles
 */
const searchArticles = async (query, page = 1, size = 10, authorId = null) => {
  const client = getES();
  if (!client) {
    throw new Error('Search service is currently unavailable.');
  }

  const from = (page - 1) * size;

  // Build filter clauses
  const filterClauses = [
    { term: { isDeleted: false } }, // Always exclude deleted docs
  ];

  if (authorId) {
    filterClauses.push({ term: { authorId } });
  }

  const response = await client.search({
    index: INDEX,
    body: {
      from,
      size,
      query: {
        bool: {
          must: [
            {
              multi_match: {
                query,
                fields: ['title^2', 'content'], // title boosted 2x in relevance
                type: 'best_fields',
                fuzziness: 'AUTO', // Allows minor typos
              },
            },
          ],
          filter: filterClauses,
        },
      },
      // Return highlighted fragments for matched terms
      highlight: {
        fields: {
          title: { number_of_fragments: 0 }, // Return full title with highlights
          content: { fragment_size: 150, number_of_fragments: 3 },
        },
        pre_tags: ['<mark>'],
        post_tags: ['</mark>'],
      },
      sort: [{ _score: 'desc' }, { createdAt: 'desc' }],
    },
  });

  const hits = response.hits.hits.map((hit) => ({
    ...hit._source,
    _id: hit._id,
    score: hit._score,
    highlight: hit.highlight || {},
  }));

  return {
    hits,
    total: response.hits.total.value,
    page,
    totalPages: Math.ceil(response.hits.total.value / size),
  };
};

/**
 * Bulk index multiple articles (used in sync script).
 * Uses upsert semantics to avoid duplicates on repeated runs.
 */
const bulkIndexArticles = async (articles) => {
  const client = getES();
  if (!client) throw new Error('Elasticsearch not connected');

  if (articles.length === 0) return { indexed: 0 };

  // Build bulk operations array: [action, document, action, document, ...]
  const operations = articles.flatMap((article) => [
    {
      index: {
        _index: INDEX,
        _id: article._id.toString(),
      },
    },
    {
      _id: article._id.toString(),
      title: article.title,
      content: article.content,
      authorId: article.authorId.toString(),
      authorName: article.authorName || '',
      isDeleted: false,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt || article.createdAt,
    },
  ]);

  const response = await client.bulk({ operations, refresh: true });

  const errors = response.items.filter((item) => item.index?.error);
  if (errors.length > 0) {
    console.warn(`⚠️  ${errors.length} bulk index errors`);
  }

  return { indexed: articles.length - errors.length, errors: errors.length };
};

module.exports = {
  indexArticle,
  softDeleteArticle,
  searchArticles,
  bulkIndexArticles,
};
