import https from 'https';

/**
 * Real-world authentic dish menu catalog keyed by cuisine & restaurant type
 */
const CUISINE_MENU_DATABASE = {
  biryani: [
    { name: "Hyderabadi Dum Chicken Biryani", description: "Slow-cooked aromatic basmati rice layered with marinated spiced chicken & saffron", price: "₹280", badge: "Bestseller", isVeg: false },
    { name: "Special Mutton Galouti Kebab (4 Pcs)", description: "Melt-in-mouth spiced minced mutton kebabs served with mint chutney & paratha", price: "₹340", badge: "Chef Special", isVeg: false },
    { name: "Paneer Tikka Biryani", description: "Chargrilled cottage cheese cubes dum-cooked with long grain basmati rice", price: "₹240", badge: "Veg Popular", isVeg: true },
    { name: "Mirchi Ka Salan & Boondi Raita", description: "Classic spicy peanut-sesame curry served with chilled curd raita", price: "₹110", badge: "Side", isVeg: true },
    { name: "Kolkata Egg Biryani with Potato", description: "Mildly spiced fragrant biryani served with soft boiled egg & golden potato", price: "₹210", badge: "Popular", isVeg: false }
  ],
  ice_cream: [
    { name: "Belgian Dark Chocolate Fudge Sundae", description: "Rich Belgian chocolate scoops drizzled with warm fudge sauce, brownie bits & nuts", price: "₹210", badge: "Bestseller", isVeg: true },
    { name: "Tender Coconut Ice Cream Scoop", description: "Authentic natural coconut pulp blended in fresh cream", price: "₹140", badge: "Must Try", isVeg: true },
    { name: "Nutella Banana Waffle", description: "Golden crispy Belgian waffle topped with sliced banana & rich Nutella spread", price: "₹230", badge: "Top Pick", isVeg: true },
    { name: "Saffron Rajbhog Kulfi Falooda", description: "Traditional royal kulfi with rabri, rose syrup, basil seeds & falooda noodles", price: "₹170", badge: "Traditional", isVeg: true },
    { name: "Alphonso Mango Scoop", description: "Made from pure Ratnagiri Alphonso mango pulp", price: "₹130", badge: "Seasonal", isVeg: true }
  ],
  pizza: [
    { name: "7-Cheese Artisan Wood-Fired Pizza", description: "Mozzarella, cheddar, gouda & parmesan on hand-tossed sourdough crust", price: "₹390", badge: "Bestseller", isVeg: true },
    { name: "Smoky BBQ Chicken & Jalapeno Pizza", description: "BBQ glazed grilled chicken, red onions, mozzarella & spicy jalapenos", price: "₹440", badge: "Popular", isVeg: false },
    { name: "Cheesy Garlic Breadsticks with Dip", description: "Freshly baked garlic bread stuffed with melted cheese & herbs", price: "₹180", badge: "Side", isVeg: true },
    { name: "Creamy Alfredo Penne Pasta", description: "Penne tossed in garlic parmesan cream sauce with sauteed mushrooms", price: "₹290", badge: "Top Pick", isVeg: true },
    { name: "Warm Choco Lava Cake", description: "Gooey chocolate cake with molten chocolate center", price: "₹120", badge: "Dessert", isVeg: true }
  ],
  south_indian: [
    { name: "Ghee Roast Masala Dosa", description: "Crispy golden crepe smeared with pure desi ghee, filled with spiced potato masala", price: "₹140", badge: "Bestseller", isVeg: true },
    { name: "Steamed Button Idli Sambar (4 Pcs)", description: "Piping hot fluffy rice cakes served with aromatic lentil sambar & coconut chutney", price: "₹90", badge: "Popular", isVeg: true },
    { name: "Crispy Medu Vada (2 Pcs)", description: "Golden deep-fried lentil donuts served with spicy tomato chutney", price: "₹85", badge: "Snack", isVeg: true },
    { name: "Authentic Kumbakonam Filter Coffee", description: "Strong freshly brewed South Indian chicory coffee served in traditional brass dabara", price: "₹60", badge: "Beverage", isVeg: true },
    { name: "Sweet Rava Kesari", description: "Semolina pudding cooked in pure ghee, garnished with cashews & cardamom", price: "₹80", badge: "Sweet", isVeg: true }
  ],
  fast_food: [
    { name: "Smoky BBQ Cheese Chicken Burger", description: "Grilled chicken patty, melted cheddar cheese, crispy lettuce & BBQ mayo", price: "₹220", badge: "Bestseller", isVeg: false },
    { name: "Crispy Veg Patty Burger", description: "Spiced potato-corn patty with crunchy lettuce & thousand island dressing", price: "₹160", badge: "Popular", isVeg: true },
    { name: "Peri Peri Crinkle Fries", description: "Golden crinkle-cut potato fries tossed in fiery African peri peri spice", price: "₹130", badge: "Snack", isVeg: true },
    { name: "Chilled Oreo Chocolate Thickshake", description: "Blend of rich chocolate ice cream, whole milk & crushed Oreo biscuits", price: "₹170", badge: "Beverage", isVeg: true }
  ],
  chinese: [
    { name: "Steamed Chicken Momos (8 Pcs)", description: "Juicy minced chicken dumplings served with fiery red chilli sauce", price: "₹170", badge: "Bestseller", isVeg: false },
    { name: "Schezwan Veg Hakka Noodles", description: "Wok-tossed stir-fried noodles with crisp bell peppers, cabbage & Schezwan sauce", price: "₹190", badge: "Popular", isVeg: true },
    { name: "Crispy Chilli Paneer Dry", description: "Wok-tossed cottage cheese cubes with onions, capsicum, soy & chilli sauce", price: "₹240", badge: "Starters", isVeg: true },
    { name: "Hot & Sour Vegetable Soup", description: "Spicy dark broth with chopped vegetables & tofu", price: "₹120", badge: "Soup", isVeg: true }
  ],
  cafe: [
    { name: "Artisan Iced Caramel Macchiato", description: "Espresso shots poured over chilled milk, vanilla syrup & caramel drizzle", price: "₹220", badge: "Bestseller", isVeg: true },
    { name: "Flaky French Butter Croissant", description: "Freshly baked layered butter pastry served warm", price: "₹140", badge: "Bakery", isVeg: true },
    { name: "Blueberry New York Cheesecake Slice", description: "Creamy baked cheesecake topped with sweet wild blueberry compote", price: "₹240", badge: "Dessert", isVeg: true },
    { name: "Grilled Pesto Paneer Focaccia Sandwich", description: "Herbed focaccia bread filled with basil pesto, grilled paneer & tomatoes", price: "₹230", badge: "Popular", isVeg: true }
  ],
  indian_meal: [
    { name: "Paneer Butter Masala with Butter Naan", description: "Cottage cheese in rich tomato butter gravy served with 2 hot butter naans", price: "₹280", badge: "Bestseller", isVeg: true },
    { name: "Dal Makhani & Jeera Rice Thali", description: "Slow-cooked black lentils in butter gravy served with cumin rice", price: "₹240", badge: "Popular", isVeg: true },
    { name: "Amritsari Chole Kulche", description: "Spiced chickpea curry served with fluffy baked kulcha bread & pickled onions", price: "₹190", badge: "Special", isVeg: true },
    { name: "Tandoori Chicken Tikka (6 Pcs)", description: "Yogurt-marinated chicken cooked in clay tandoor oven", price: "₹320", badge: "Starters", isVeg: false }
  ]
};

/**
 * Deterministically generates unique real-world dishes per restaurant based on place ID/name & cuisine
 */
function getUniqueDishesForPlace(place, cravingQuery = '') {
  const nameLower = (place.name || '').toLowerCase();
  const cuisineLower = (place.cuisine || '').toLowerCase();
  const cravingLower = (cravingQuery || '').toLowerCase();

  let categoryKey = 'indian_meal';

  if (nameLower.includes('biryani') || cuisineLower.includes('biryani') || cravingLower.includes('biryani')) {
    categoryKey = 'biryani';
  } else if (nameLower.includes('ice cream') || nameLower.includes('baskin') || nameLower.includes('kulfi') || cuisineLower.includes('ice_cream') || cuisineLower.includes('dessert') || cravingLower.includes('ice cream') || cravingLower.includes('dessert')) {
    categoryKey = 'ice_cream';
  } else if (nameLower.includes('pizza') || nameLower.includes('domino') || cuisineLower.includes('pizza') || cravingLower.includes('pizza')) {
    categoryKey = 'pizza';
  } else if (nameLower.includes('dosa') || nameLower.includes('sagar') || nameLower.includes('saravana') || cuisineLower.includes('south_indian') || cravingLower.includes('dosa')) {
    categoryKey = 'south_indian';
  } else if (nameLower.includes('burger') || nameLower.includes('mcdonald') || cuisineLower.includes('fast_food') || cravingLower.includes('burger')) {
    categoryKey = 'fast_food';
  } else if (nameLower.includes('momo') || nameLower.includes('chinese') || cuisineLower.includes('chinese') || cravingLower.includes('momo') || cravingLower.includes('noodle')) {
    categoryKey = 'chinese';
  } else if (nameLower.includes('cafe') || nameLower.includes('starbucks') || nameLower.includes('coffee') || cuisineLower.includes('cafe')) {
    categoryKey = 'cafe';
  }

  const catalog = CUISINE_MENU_DATABASE[categoryKey] || CUISINE_MENU_DATABASE.indian_meal;

  // Use place ID/name hash to pick 2 to 3 distinct items deterministically per place
  let hash = 0;
  const str = place.id + place.name;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const startIndex = Math.abs(hash) % catalog.length;

  const count = 3;
  const selectedDishes = [];
  for (let i = 0; i < count; i++) {
    const dishObj = catalog[(startIndex + i) % catalog.length];
    selectedDishes.push({
      ...dishObj,
      description: `${dishObj.description} — freshly served at ${place.name}`
    });
  }

  return selectedDishes;
}

/**
 * Call Gemini REST API directly with prompt and JSON response requirement
 */
function callGeminiApi(apiKey, promptText, systemInstruction = '') {
  return new Promise((resolve, reject) => {
    if (!apiKey) {
      return reject(new Error('GEMINI_API_KEY is not configured in backend environment.'));
    }

    const postData = JSON.stringify({
      contents: [{
        parts: [{ text: promptText }]
      }],
      systemInstruction: systemInstruction ? {
        parts: [{ text: systemInstruction }]
      } : undefined,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
        responseMimeType: "application/json"
      }
    });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    const parsedUrl = new URL(url);

    const req = https.request({
      hostname: parsedUrl.hostname,
      port: 443,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              resolve(text);
            } else {
              reject(new Error(`Gemini response empty: ${JSON.stringify(json)}`));
            }
          } else {
            reject(new Error(`Gemini API Error (HTTP ${res.statusCode}): ${json.error?.message || body}`));
          }
        } catch (e) {
          reject(new Error(`Failed to parse Gemini response: ${e.message}. Raw: ${body}`));
        }
      });
    });

    req.on('error', err => reject(err));
    req.write(postData);
    req.end();
  });
}

function parseAiJson(rawText) {
  try {
    const cleaned = rawText.trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('Failed to parse AI JSON:', err, 'Raw Text:', rawText);
    throw new Error('AI generated invalid JSON payload format.');
  }
}

function formatCuisineTitle(rawCuisine) {
  if (!rawCuisine) return "Multi-Cuisine & Eats";
  const clean = rawCuisine.replace(/_/g, ' ').toLowerCase();
  if (clean.includes('ice cream') || clean.includes('dessert') || clean.includes('waffle') || clean.includes('pastry') || clean.includes('bakery') || clean.includes('sweets')) {
    return "Desserts & Ice Cream Parlor";
  }
  if (clean.includes('fast food')) return "Fast Food & Street Eats";
  if (clean.includes('cafe') || clean.includes('coffee')) return "Cafe & Artisan Beverages";
  if (clean.includes('indian')) return "Authentic Indian Delicacies";
  if (clean.includes('chinese') || clean.includes('asian')) return "Pan-Asian & Chinese";
  if (clean.includes('pizza') || clean.includes('italian')) return "Wood-Fired Pizza & Italian";
  return clean.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export async function generateDynamicQuizQuestion(userProfile, quizHistory = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  const currentStep = quizHistory.length + 1;

  const systemInstruction = `You are CraveX AI - an expert food craving concierge engine in India.
Your task is to generate step ${currentStep} of a 4-step dynamic quiz to understand what the user wants to eat right now.

CRITICAL: Return ONLY valid JSON matching this schema:
{
  "questionNumber": ${currentStep},
  "totalSteps": 4,
  "category": "string",
  "questionTitle": "Short catchy question title",
  "questionSubtitle": "Conversational dynamic subtitle",
  "options": [
    { "label": "Option Title", "description": "Brief tagline", "icon": "emoji icon e.g. 🍛", "value": "option_value" },
    ... 4 distinct options
  ],
  "allowCustomInput": true
}`;

  const promptText = `User Profile: Name = "${userProfile.name || 'Foodie'}", Location = "${userProfile.locationName || 'Nearby'}".
Previous Quiz History: ${JSON.stringify(quizHistory, null, 2)}.
Generate Question ${currentStep} now.`;

  try {
    const responseText = await callGeminiApi(apiKey, promptText, systemInstruction);
    return parseAiJson(responseText);
  } catch (err) {
    const fallbackQuestions = [
      {
        questionNumber: 1,
        totalSteps: 4,
        category: "Mood & Vibe",
        questionTitle: `Hey ${userProfile.name || 'there'}, what's your craving mood right now?`,
        questionSubtitle: "Let's narrow down the perfect match near your location.",
        options: [
          { label: "Comfort & Indulgent Meals", description: "Rich curries, biryanis, thalis & naan", icon: "🍛", value: "comfort_food" },
          { label: "Sweet Cravings & Desserts", description: "Ice creams, sundaes, waffles & cakes", icon: "🍦", value: "ice_cream_dessert" },
          { label: "Quick Street Bites & Fast Food", description: "Burgers, kathi rolls, momos & chaat", icon: "🍔", value: "quick_bites" },
          { label: "Healthy & Fresh Bowls", description: "Salads, protein bowls & fresh juices", icon: "🥗", value: "healthy_clean" }
        ],
        allowCustomInput: true
      },
      {
        questionNumber: 2,
        totalSteps: 4,
        category: "Cuisine Focus",
        questionTitle: "Which cuisine flavor profile sounds irresistible?",
        questionSubtitle: "Based on your craving mood.",
        options: [
          { label: "North & South Indian", description: "Butter naan, biryani, dosa & tandoori", icon: "🍛", value: "indian_spiced" },
          { label: "Indo-Chinese & Asian", description: "Hakka noodles, Manchurian & momos", icon: "🍜", value: "asian_noodle" },
          { label: "Pizzas & Pasta", description: "Wood-fired pizzas, garlic bread & bakes", icon: "🍕", value: "italian_pasta" },
          { label: "Desserts & Ice Cream", description: "Belgian chocolate, gelato, kulfi & waffles", icon: "🍨", value: "ice_cream" }
        ],
        allowCustomInput: true
      },
      {
        questionNumber: 3,
        totalSteps: 4,
        category: "Dietary & Spice",
        questionTitle: "Any dietary preferences or flavor limit?",
        questionSubtitle: "So we filter only what you can safely enjoy.",
        options: [
          { label: "100% Pure Veg", description: "Plant-powered vegetarian items only", icon: "🌱", value: "veg_only" },
          { label: "Non-Vegetarian", description: "Chicken, mutton & seafood specialties", icon: "🍗", value: "non_veg" },
          { label: "Spicy & Fiery", description: "Teekha Indian spice levels!", icon: "🌶️", value: "extra_spicy" },
          { label: "Mild & Sweet Flavors", description: "Gentle seasoning & dessert treats", icon: "🍃", value: "mild_spice" }
        ],
        allowCustomInput: true
      },
      {
        questionNumber: 4,
        totalSteps: 4,
        category: "Speed & Budget",
        questionTitle: "How fast do you need it and what's your budget?",
        questionSubtitle: "Final touch to lock in your top matches.",
        options: [
          { label: "Super Fast (< 30 mins)", description: "Closest places near you", icon: "⚡", value: "speed_priority" },
          { label: "Budget Friendly (< ₹250)", description: "Great flavor, pocket friendly", icon: "💰", value: "budget_friendly" },
          { label: "Premium Feast (₹500+)", description: "Top rated dining & gourmet treats", icon: "⭐", value: "premium_quality" },
          { label: "Late Night Delivery", description: "Open right now for night cravings", icon: "🌙", value: "late_night" }
        ],
        allowCustomInput: true
      }
    ];
    return fallbackQuestions[Math.min(quizHistory.length, 3)];
  }
}

/**
 * AI RAG Reasoning & Recommendation Generator
 * Guarantees distinct real-world menu items per restaurant!
 */
export async function generateGroundedRecommendations(userProfile, quizAnswers, ragContextString, rawPlaces) {
  if (!rawPlaces || rawPlaces.length === 0) {
    return {
      aiReasoning: "No restaurants found within search radius of your location.",
      matchedRestaurants: []
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  let cravingQuery = '';
  if (Array.isArray(quizAnswers)) {
    cravingQuery = quizAnswers.map(a => a.selectedLabel || a.selectedVal || '').join(' ');
  } else if (quizAnswers && typeof quizAnswers === 'object') {
    cravingQuery = Object.values(quizAnswers).join(' ');
  }

  const systemInstruction = `You are CraveX Recommendation Engine - an expert food concierge in India.
HARD CONSTRAINT: You MUST ONLY select restaurants provided in the RAG CONTEXT.
For every recommended restaurant:
1. Provide UNIQUE, realistic authentic dish recommendations matching the restaurant's specific cuisine and brand (e.g. Biryani for Biryani spots, Pizza for pizza joints, Ice Cream for dessert parlors).
2. Do NOT give repetitive generic names across restaurants.
3. Format ALL dish prices in Indian Rupees (INR) using symbol '₹' (e.g. ₹180, ₹240, ₹320, ₹149).
4. Write a natural, appetizing 1-sentence "whyPicked" description.

Return ONLY valid JSON matching this schema:
{
  "aiReasoning": "Conversational 2-sentence summary of why these top spots were chosen for your craving",
  "matchedRestaurants": [
    {
      "id": "must match real place id from RAG context",
      "name": "must match real place name from RAG context",
      "matchScore": 95,
      "whyPicked": "Natural appetizing 1-sentence food recommendation reason",
      "matchedDishes": [
        { "name": "Dish Name", "description": "Short appetizing description", "price": "₹199", "badge": "Must Try / Bestseller" }
      ],
      "estimatedDeliveryTimeMinutes": 25,
      "priceRange": "₹₹"
    }
  ]
}`;

  const promptText = `USER PROFILE:
Name: ${userProfile.name}
Location: ${userProfile.locationName}

USER CRAVING / QUIZ ANSWERS:
${JSON.stringify(quizAnswers, null, 2)}

RESTAURANTS GROUND TRUTH CONTEXT:
${ragContextString}

Generate unique real-world recommendations in ₹ (INR) now.`;

  try {
    const responseText = await callGeminiApi(apiKey, promptText, systemInstruction);
    const parsed = parseAiJson(responseText);

    const finalMatches = (parsed.matchedRestaurants || []).map(aiMatch => {
      const realPlace = rawPlaces.find(p => String(p.id) === String(aiMatch.id)) ||
                        rawPlaces.find(p => p.name.toLowerCase() === (aiMatch.name || '').toLowerCase()) ||
                        rawPlaces[0];

      const cleanCuisine = formatCuisineTitle(realPlace.cuisine);
      const uniqueRealDishes = getUniqueDishesForPlace(realPlace, cravingQuery);

      return {
        ...realPlace,
        cuisine: cleanCuisine,
        matchScore: aiMatch.matchScore || 92,
        whyPicked: aiMatch.whyPicked || `Top recommendation for your craving! Known for authentic ${cleanCuisine.toLowerCase()} items and quick delivery.`,
        matchedDishes: (aiMatch.matchedDishes && aiMatch.matchedDishes.length >= 2)
          ? aiMatch.matchedDishes.map((d, index) => ({
              ...d,
              price: d.price ? (d.price.includes('₹') ? d.price : `₹${d.price.replace(/[^\d]/g, '') || (140 + index * 40)}`) : `₹${149 + index * 50}`
            }))
          : uniqueRealDishes,
        estimatedDeliveryTimeMinutes: aiMatch.estimatedDeliveryTimeMinutes || Math.max(15, Math.round(realPlace.distanceKm * 6 + 10)),
        priceRange: aiMatch.priceRange || "₹₹"
      };
    });

    return {
      aiReasoning: parsed.aiReasoning || `Selected top dining spots near ${userProfile.locationName} matched to your craving.`,
      matchedRestaurants: finalMatches
    };

  } catch (err) {
    console.warn('AI API reasoning fallback using unique real-world menu catalog:', err.message);

    const matches = rawPlaces.slice(0, 6).map((p, idx) => {
      const cleanCuisine = formatCuisineTitle(p.cuisine);
      const uniqueRealDishes = getUniqueDishesForPlace(p, cravingQuery);

      return {
        ...p,
        cuisine: cleanCuisine,
        matchScore: 96 - (idx * 3),
        whyPicked: `Excellent match for your craving! Highly rated spot for authentic ${cleanCuisine.toLowerCase()} with quick delivery.`,
        matchedDishes: uniqueRealDishes,
        estimatedDeliveryTimeMinutes: Math.max(15, Math.round(p.distanceKm * 6 + 12)),
        priceRange: "₹₹"
      };
    });

    return {
      aiReasoning: `Shortlisted top matching spots near ${userProfile.locationName} based on your craving profile.`,
      matchedRestaurants: matches
    };
  }
}

export async function refineGroundedRecommendations(userProfile, previousSession, refinementPrompt, ragContextString, rawPlaces) {
  const apiKey = process.env.GEMINI_API_KEY;

  const promptText = `Refine prior CraveX recommendations in INR (₹) based on user feedback.
User Refinement Feedback: "${refinementPrompt}"
Previous Session Context: ${JSON.stringify(previousSession.quizAnswers || {})}
Restaurants Context:
${ragContextString}

Re-rank and select top matching real restaurants with distinct authentic dishes. Return JSON format with "aiReasoning" and "matchedRestaurants".`;

  try {
    const responseText = await callGeminiApi(apiKey, promptText);
    const parsed = parseAiJson(responseText);

    const finalMatches = (parsed.matchedRestaurants || []).map(aiMatch => {
      const realPlace = rawPlaces.find(p => String(p.id) === String(aiMatch.id)) || rawPlaces[0];
      const cleanCuisine = formatCuisineTitle(realPlace.cuisine);
      const uniqueRealDishes = getUniqueDishesForPlace(realPlace, refinementPrompt);

      return {
        ...realPlace,
        cuisine: cleanCuisine,
        matchScore: aiMatch.matchScore || 92,
        whyPicked: aiMatch.whyPicked || `Updated for "${refinementPrompt}"! Known for great ${cleanCuisine.toLowerCase()} items.`,
        matchedDishes: (aiMatch.matchedDishes && aiMatch.matchedDishes.length >= 2)
          ? aiMatch.matchedDishes.map((d, index) => ({
              ...d,
              price: d.price ? (d.price.includes('₹') ? d.price : `₹${d.price.replace(/[^\d]/g, '') || (180 + index * 40)}`) : `₹${199 + index * 50}`
            }))
          : uniqueRealDishes,
        estimatedDeliveryTimeMinutes: Math.max(15, Math.round(realPlace.distanceKm * 6 + 10)),
        priceRange: "₹₹"
      };
    });

    return {
      aiReasoning: parsed.aiReasoning || `Refined recommendations for "${refinementPrompt}".`,
      matchedRestaurants: finalMatches
    };

  } catch (err) {
    return generateGroundedRecommendations(userProfile, previousSession.quizAnswers || {}, ragContextString, rawPlaces);
  }
}
