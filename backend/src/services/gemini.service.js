const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

/**
 * Lazily initialize the Gemini client.
 * Fails loudly if API key is missing.
 */
const getGenAI = () => {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not configured.');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

/**
 * Generate a concise summary of an article using Google Gemini.
 *
 * Flow (with Redis caching in controller):
 *   1. Check Redis → return cached summary if found
 *   2. Call this function → Gemini generates summary
 *   3. Store in Redis → serve from cache on subsequent requests
 *
 * @param {string} title   - Article title
 * @param {string} content - Article full content
 * @returns {Promise<string>} - Generated summary
 */
const generateSummary = async (title, content) => {
  const ai = getGenAI();
  const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
You are a professional article summarizer. Read the following article and provide a clear, concise summary in 3-5 sentences. 
Focus on the main points, key insights, and conclusions. Write in a neutral, informative tone.

Article Title: ${title}

Article Content:
${content}

Summary:`.trim();

  const result = await model.generateContent(prompt);
  const response = result.response;
  const summary = response.text().trim();

  if (!summary) {
    throw new Error('Gemini returned an empty summary.');
  }

  return summary;
};

module.exports = { generateSummary };
