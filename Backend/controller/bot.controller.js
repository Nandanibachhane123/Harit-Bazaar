import Product from '../models/product.model.js';  // use YOUR exact product model path
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

export const botSearch = async (req, res) => {
  try {
    const { userMessage } = req.body;

    // Step 1: Gemini extracts keywords
    const keywordResult = await model.generateContent(`
      Extract product search keywords from this message.
      Return ONLY a JSON array of keywords, nothing else, no explanation.
      Message: "${userMessage}"
      Example output: ["organic", "vegetables", "fresh"]
    `);

    let keywords = [];
    try {
      const cleaned = keywordResult.response.text().trim().replace(/\`\`\`json|\`\`\`/g, '');
      keywords = JSON.parse(cleaned);
    } catch {
      keywords = [userMessage];
    }

    // Step 2: Search MongoDB
    let products = await Product.find(
      { $text: { $search: keywords.join(' ') } },
      { score: { $meta: 'textScore' } }
    )
    .select('title description category price images image')
    .sort({ score: { $meta: 'textScore' } })
    .limit(5);

    // Fallback to regex if nothing found
    if (products.length === 0) {
      products = await Product.find({
        $or: [
          { title:       { $regex: keywords.join('|'), $options: 'i' } },
          { description: { $regex: keywords.join('|'), $options: 'i' } },
          { category:    { $regex: keywords.join('|'), $options: 'i' } },
        ]
      })
      .select('title description category price images image')
      .limit(5);
    }

    // Step 3: Normalize image field
    const normalizedProducts = products.map(p => {
      const prod = p.toObject();
      prod.imageUrl =
        (Array.isArray(prod.images) && prod.images[0])
        || prod.image
        || null;
      return prod;
    });

    // Step 4: Gemini writes friendly reply
    const replyResult = await model.generateContent(`
      You are HaritBot, assistant for HaritBazaar, an eco-friendly store in India.
      User searched: "${userMessage}". Found ${normalizedProducts.length} products.
      Write a short friendly 1-line reply. Use 1 eco-friendly emoji.
      If 0 results, suggest trying different keywords.
    `);

    res.json({
      reply: replyResult.response.text().trim(),
      products: normalizedProducts
    });

  } catch (err) {
    console.error('Bot error:', err.message);
    res.status(500).json({ error: 'Bot unavailable, please try again.' });
  }
};