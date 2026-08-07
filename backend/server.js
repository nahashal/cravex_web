import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fetchLiveNearbyPlaces, geocodeAddress } from './services/placesService.js';
import { vectorStore } from './services/vectorStore.js';
import {
  generateDynamicQuizQuestion,
  generateGroundedRecommendations,
  refineGroundedRecommendations
} from './services/aiService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Print Server Configuration Banner
console.log('----------------------------------------------------');
console.log('🚀 CraveX Live AI & RAG Backend Proxy Starting');
console.log(`🔑 GEMINI_API_KEY Configured: ${process.env.GEMINI_API_KEY ? 'YES (Active)' : 'NO (Missing)'}`);
console.log('🌐 Open-Source Places Engine: OpenStreetMap Overpass Active');
console.log('----------------------------------------------------');

/**
 * Health check route
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    appName: 'CraveX AI Food Platform',
    zeroMockDataPolicy: 'STRICT_ENFORCED',
    timestamp: new Date().toISOString()
  });
});

/**
 * Geocoding Endpoint (Converts address string to Lat/Lng via Nominatim OSM)
 */
app.post('/api/geocode', async (req, res) => {
  try {
    const { address } = req.body;
    if (!address) return res.status(400).json({ error: 'Address string required' });

    const location = await geocodeAddress(address);
    res.json(location);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * Direct Live Nearby Places API Endpoint
 */
app.get('/api/places/nearby', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const craving = req.query.craving || '';

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ error: 'Valid lat and lng query parameters are required.' });
    }

    const places = await fetchLiveNearbyPlaces(lat, lng, 8000, craving);
    res.json({
      success: true,
      count: places.length,
      places: places,
      zeroMockEnforced: true
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Dynamic AI Quiz Next Question Endpoint
 */
app.post('/api/quiz/next-question', async (req, res) => {
  try {
    const { userProfile, quizHistory } = req.body;
    const question = await generateDynamicQuizQuestion(userProfile || {}, quizHistory || []);
    res.json(question);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Core RAG Recommendation Endpoint - Craving-First Grounded Selection
 */
app.post('/api/recommend', async (req, res) => {
  try {
    const { userProfile, quizAnswers } = req.body;

    if (!userProfile || userProfile.lat === undefined || userProfile.lng === undefined) {
      return res.status(400).json({ error: 'Valid user profile with lat/lng coordinates is required.' });
    }

    // 1. Extract craving query string FIRST from custom input or quiz answers
    let queryText = '';
    if (Array.isArray(quizAnswers)) {
      queryText = quizAnswers.map(a => a.selectedLabel || a.selectedVal || '').join(' ');
    } else if (quizAnswers && typeof quizAnswers === 'object') {
      queryText = Object.values(quizAnswers).join(' ');
    }

    // 2. Fetch live real-world restaurants targeted directly to user's craving
    console.log(`[RAG Pipeline] Fetching live places matching craving "${queryText}" near (${userProfile.lat}, ${userProfile.lng}) for ${userProfile.name}...`);
    const rawPlaces = await fetchLiveNearbyPlaces(userProfile.lat, userProfile.lng, 8000, queryText);

    if (rawPlaces.length === 0) {
      return res.json({
        emptyState: true,
        message: `No real restaurants found within range matching your craving "${queryText}". Try broadening your search. Zero synthetic fallback data was generated per CraveX hard policy.`,
        matchedRestaurants: [],
        aiReasoning: "Zero places retrieved from live place APIs."
      });
    }

    // 3. Index live places into RAG Vector Store
    console.log(`[RAG Pipeline] Indexing ${rawPlaces.length} real places into vector memory store...`);
    vectorStore.indexLivePlaces(rawPlaces);

    // 4. Search vector store for top matching candidate places (Craving relevance prioritized)
    const topGroundedPlaces = vectorStore.search(queryText, 8);
    const ragContextString = vectorStore.formatContextForRAG(topGroundedPlaces);

    // 5. Run AI reasoning grounded strictly in RAG context
    console.log(`[RAG Pipeline] Running AI grounded recommendation reasoning for "${queryText}"...`);
    const recommendations = await generateGroundedRecommendations(
      userProfile,
      quizAnswers,
      ragContextString,
      topGroundedPlaces
    );

    res.json({
      success: true,
      totalRealPlacesFound: rawPlaces.length,
      ragCandidatesEvaluated: topGroundedPlaces.length,
      aiReasoning: recommendations.aiReasoning,
      matchedRestaurants: recommendations.matchedRestaurants
    });

  } catch (err) {
    console.error('Error in /api/recommend:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Conversational Session Refinement Endpoint
 */
app.post('/api/refine', async (req, res) => {
  try {
    const { userProfile, previousSession, refinementPrompt } = req.body;

    if (!userProfile || userProfile.lat === undefined || userProfile.lng === undefined) {
      return res.status(400).json({ error: 'Valid user profile with lat/lng coordinates is required.' });
    }

    // Re-query live places for refined craving prompt
    const rawPlaces = await fetchLiveNearbyPlaces(userProfile.lat, userProfile.lng, 8000, refinementPrompt);

    if (rawPlaces.length === 0) {
      return res.status(404).json({ error: 'No places found matching your refinement request.' });
    }

    vectorStore.indexLivePlaces(rawPlaces);
    const topGroundedPlaces = vectorStore.search(refinementPrompt, 8);
    const ragContextString = vectorStore.formatContextForRAG(topGroundedPlaces);

    const refinedResult = await refineGroundedRecommendations(
      userProfile,
      previousSession || {},
      refinementPrompt,
      ragContextString,
      topGroundedPlaces
    );

    res.json(refinedResult);
  } catch (err) {
    console.error('Error in /api/refine:', err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ CraveX Backend Proxy Server listening on port ${PORT}`);
});
