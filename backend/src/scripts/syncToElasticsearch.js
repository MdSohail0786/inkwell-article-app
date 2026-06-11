/**
 * MongoDB → Elasticsearch Sync Script
 *
 * Syncs all existing MongoDB articles into Elasticsearch.
 * Idempotent: uses MongoDB _id as ES document ID, so running
 * multiple times will upsert (not duplicate) documents.
 *
 * Usage: npm run sync
 *        node src/scripts/syncToElasticsearch.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const { Client } = require('@elastic/elasticsearch');

const Article = require('../models/Article.model');
const User = require('../models/User.model');

const BATCH_SIZE = 100; // Process articles in batches to avoid memory issues

async function main() {
  console.log('🔄 Starting MongoDB → Elasticsearch sync...\n');

  // ─── Connect to MongoDB ──────────────────────────────────────────────────
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB connected');

  // ─── Connect to Elasticsearch ────────────────────────────────────────────
  const esClient = new Client({
    node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  });

  await esClient.ping();
  console.log('✅ Elasticsearch connected\n');

  // ─── Ensure index exists ─────────────────────────────────────────────────
  const indexExists = await esClient.indices.exists({ index: 'articles' });
  if (!indexExists) {
    await esClient.indices.create({
      index: 'articles',
      body: {
        mappings: {
          properties: {
            _id: { type: 'keyword' },
            title: { type: 'text', fields: { keyword: { type: 'keyword' } } },
            content: { type: 'text' },
            authorId: { type: 'keyword' },
            authorName: { type: 'keyword' },
            isDeleted: { type: 'boolean' },
            createdAt: { type: 'date' },
            updatedAt: { type: 'date' },
          },
        },
        settings: { number_of_shards: 1, number_of_replicas: 0 },
      },
    });
    console.log('📋 Created "articles" index in Elasticsearch');
  }

  // ─── Count and batch process ──────────────────────────────────────────────
  const totalArticles = await Article.countDocuments();
  console.log(`📊 Found ${totalArticles} articles in MongoDB\n`);

  if (totalArticles === 0) {
    console.log('ℹ️  No articles to sync.');
    return cleanup(mongoose, 0, 0);
  }

  let processed = 0;
  let indexed = 0;
  let errors = 0;

  // Process in batches to handle large datasets
  for (let skip = 0; skip < totalArticles; skip += BATCH_SIZE) {
    const articles = await Article.find({})
      .populate('authorId', 'name')
      .skip(skip)
      .limit(BATCH_SIZE)
      .lean();

    if (articles.length === 0) break;

    // Build bulk operations — index action + document pairs
    const operations = articles.flatMap((article) => [
      {
        index: {
          _index: 'articles',
          _id: article._id.toString(), // Using MongoDB _id ensures idempotency
        },
      },
      {
        _id: article._id.toString(),
        title: article.title,
        content: article.content,
        authorId: article.authorId?._id?.toString() || article.authorId?.toString() || '',
        authorName: article.authorId?.name || 'Unknown',
        isDeleted: false,
        createdAt: article.createdAt,
        updatedAt: article.updatedAt || article.createdAt,
      },
    ]);

    const response = await esClient.bulk({ operations, refresh: false });

    const batchErrors = response.items.filter((item) => item.index?.error);
    indexed += articles.length - batchErrors.length;
    errors += batchErrors.length;
    processed += articles.length;

    if (batchErrors.length > 0) {
      console.warn(`  ⚠️  ${batchErrors.length} errors in this batch`);
      batchErrors.forEach((e) => console.warn('    ', e.index?.error?.reason));
    }

    const percent = Math.round((processed / totalArticles) * 100);
    console.log(`  ✓ Batch ${Math.ceil(skip / BATCH_SIZE) + 1}: ${processed}/${totalArticles} (${percent}%)`);
  }

  // Force index refresh so data is searchable immediately
  await esClient.indices.refresh({ index: 'articles' });

  return cleanup(mongoose, indexed, errors);
}

async function cleanup(mongoose, indexed, errors) {
  await mongoose.disconnect();
  console.log(`\n${'─'.repeat(40)}`);
  console.log(`✅ Sync complete!`);
  console.log(`   Indexed: ${indexed}`);
  console.log(`   Errors:  ${errors}`);
  console.log(`${'─'.repeat(40)}`);
  process.exit(errors > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('❌ Sync failed:', err.message);
  process.exit(1);
});
