/**
 * Wrap an async Express route handler to catch errors automatically.
 * Eliminates repetitive try/catch in every controller.
 *
 * Usage: router.get('/route', asyncHandler(async (req, res) => { ... }))
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Build a standard paginated response object.
 */
const paginatedResponse = (data, total, page, limit) => ({
  data,
  pagination: {
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / limit),
    hasNext: page < Math.ceil(total / limit),
    hasPrev: page > 1,
  },
});

/**
 * Sanitize pagination query params.
 * Returns safe page and limit integers.
 */
const parsePagination = (query, defaultLimit = 10, maxLimit = 50) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
};

module.exports = { asyncHandler, paginatedResponse, parsePagination };
