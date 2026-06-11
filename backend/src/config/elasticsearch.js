const { Client } = require('@elastic/elasticsearch');

let esClient = null;

/**
 * Initialize Elasticsearch client.
 * Creates the 'articles' index with proper mappings if it doesn't exist.
 */
const connectElasticsearch = async () => {
  try {
    esClient = new Client({
      node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
    });

    // Verify connection
    await esClient.ping();
    console.log('✅ Elasticsearch connected');

    // Create index with mappings if it doesn't exist
    await ensureIndexExists();
  } catch (error) {
    console.warn('⚠️  Elasticsearch unavailable:', error.message);
    console.warn('    Search features will be disabled.');
  }
};

/**
 * Ensure the articles index exists with correct field mappings.
 * text fields support full-text search; keyword fields support exact match.
 */
const ensureIndexExists = async () => {
  try {
    const exists = await esClient.indices.exists({ index: 'articles' });

    if (!exists) {
      await esClient.indices.create({
        index: 'articles',
        body: {
          mappings: {
            properties: {
              _id: { type: 'keyword' },
              title: {
                type: 'text',
                fields: { keyword: { type: 'keyword' } }, // for sorting
                analyzer: 'standard',
              },
              content: { type: 'text', analyzer: 'standard' },
              authorId: { type: 'keyword' },
              authorName: { type: 'keyword' },
              isDeleted: { type: 'boolean' },  // soft-delete flag
              createdAt: { type: 'date' },
              updatedAt: { type: 'date' },
            },
          },
          settings: {
            number_of_shards: 1,
            number_of_replicas: 0,
          },
        },
      });
      console.log('📋 Elasticsearch "articles" index created');
    }
  } catch (err) {
    console.warn('⚠️  Could not create ES index:', err.message);
  }
};

const getES = () => esClient;

module.exports = connectElasticsearch;
module.exports.getES = getES;
