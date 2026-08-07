import http from 'http';
import https from 'https';

/**
 * Helper to perform HTTP/HTTPS JSON requests with proper User-Agent header
 */
function fetchJson(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const transport = parsedUrl.protocol === 'https:' ? https : http;
    const reqOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: options.method || 'GET',
      headers: {
        'User-Agent': 'CraveX-IndiaFoodDeliveryApp/1.0 (Live AI RAG India Platform)',
        'Accept': 'application/json',
        ...(options.headers || {})
      },
      timeout: 10000
    };

    const req = transport.request(reqOptions, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(JSON.parse(body));
          } else {
            resolve({ error: `HTTP ${res.statusCode}`, raw: body });
          }
        } catch (e) {
          resolve({ error: 'Failed to parse JSON response', raw: body });
        }
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ error: 'Request timeout' });
    });

    req.on('error', (err) => reject(err));
    if (options.body) req.write(options.body);
    req.end();
  });
}

/**
 * Calculates Haversine distance in kilometers between two lat/lng pairs
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round((R * c) * 10) / 10;
}

/**
 * Geocodes an address string to { lat, lng, formattedAddress } using Nominatim OSM restricted to India
 */
export async function geocodeAddress(addressString) {
  if (!addressString || !addressString.trim()) {
    throw new Error('Address string is required for geocoding.');
  }

  const encodedUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressString)}&countrycodes=in&limit=1&addressdetails=1`;
  const results = await fetchJson(encodedUrl);

  if (Array.isArray(results) && results.length > 0) {
    const item = results[0];
    return {
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      formattedAddress: item.display_name
    };
  }

  const fallbackUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressString)}&limit=1&addressdetails=1`;
  const fallbackResults = await fetchJson(fallbackUrl);
  if (Array.isArray(fallbackResults) && fallbackResults.length > 0) {
    const item = fallbackResults[0];
    return {
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      formattedAddress: item.display_name
    };
  }

  throw new Error(`Address '${addressString}' could not be located.`);
}

/**
 * Default India fallback coordinates (Connaught Place, New Delhi, India)
 */
const DEFAULT_INDIA_LAT = 28.6315;
const DEFAULT_INDIA_LNG = 77.2167;

/**
 * Extracts key craving terms from user quiz/custom craving string
 * e.g. "I want Belgian chocolate ice cream" -> ["ice cream", "dessert", "chocolate"]
 * e.g. "Hyderabadi biryani with chicken" -> ["biryani", "chicken", "indian"]
 */
function extractCravingKeywords(cravingText = '') {
  if (!cravingText) return [];
  const text = cravingText.toLowerCase();
  const keywords = [];

  const foodCategories = [
    { term: 'biryani', tags: ['biryani', 'indian', 'rice'] },
    { term: 'ice cream', tags: ['ice_cream', 'dessert', 'sweets'] },
    { term: 'kulfi', tags: ['ice_cream', 'dessert', 'sweets'] },
    { term: 'dessert', tags: ['dessert', 'bakery', 'pastry', 'sweets'] },
    { term: 'cake', tags: ['bakery', 'pastry', 'dessert'] },
    { term: 'waffle', tags: ['waffle', 'dessert', 'bakery'] },
    { term: 'pizza', tags: ['pizza', 'italian', 'fast_food'] },
    { term: 'burger', tags: ['burger', 'fast_food'] },
    { term: 'momo', tags: ['chinese', 'asian', 'fast_food'] },
    { term: 'noodles', tags: ['chinese', 'asian'] },
    { term: 'dosa', tags: ['south_indian', 'indian'] },
    { term: 'thali', tags: ['indian', 'regional'] },
    { term: 'roll', tags: ['fast_food', 'street_food'] },
    { term: 'chaat', tags: ['street_food', 'indian'] },
    { term: 'coffee', tags: ['cafe', 'coffee'] },
    { term: 'tea', tags: ['cafe', 'tea'] },
    { term: 'seafood', tags: ['seafood', 'fish'] },
    { term: 'chicken', tags: ['chicken', 'non_veg'] }
  ];

  for (const item of foodCategories) {
    if (text.includes(item.term)) {
      keywords.push(item.term);
    }
  }

  return keywords;
}

/**
 * Fetches real, live dining, fast food, ice cream parlors & specific craving outlets near (lat, lng).
 * PRIORITIZES restaurants that serve the user's specific craving!
 */
export async function fetchLiveNearbyPlaces(lat, lng, radiusMeters = 8000, cravingText = '') {
  const validLat = (typeof lat === 'number' && !isNaN(lat)) ? lat : DEFAULT_INDIA_LAT;
  const validLng = (typeof lng === 'number' && !isNaN(lng)) ? lng : DEFAULT_INDIA_LNG;

  const cravingKeywords = extractCravingKeywords(cravingText);
  const primaryTerm = cravingKeywords[0] || (cravingText ? cravingText.trim().split(' ')[0] : '');

  let elements = [];

  // 1. If user typed a specific craving, search Nominatim bounded search specifically for places with that craving in their name/type!
  if (primaryTerm && primaryTerm.length > 2) {
    try {
      const delta = 0.15; // ~15 km bounding box
      const viewbox = `${validLng - delta},${validLat + delta},${validLng + delta},${validLat - delta}`;
      const searchUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(primaryTerm)}&viewbox=${viewbox}&bounded=1&limit=25&addressdetails=1`;
      const specificResults = await fetchJson(searchUrl);

      if (Array.isArray(specificResults) && specificResults.length > 0) {
        const specificElements = specificResults.map(item => ({
          id: item.place_id,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          tags: {
            name: item.display_name.split(',')[0],
            cuisine: primaryTerm.toLowerCase(),
            'addr:street': item.address?.road || item.address?.suburb
          }
        }));
        elements.push(...specificElements);
      }
    } catch (e) {
      console.warn('Specific craving Nominatim search failed:', e.message);
    }
  }

  // 2. Query OpenStreetMap Overpass with targeted tag matching
  const cravingFilter = primaryTerm ? `[~"cuisine|name|amenity|shop"~"${primaryTerm}", i]` : '';
  const overpassQuery = `
    [out:json][timeout:12];
    (
      node["amenity"~"restaurant|cafe|fast_food|food_court|ice_cream"]${cravingFilter}(around:${radiusMeters},${validLat},${validLng});
      node["shop"~"bakery|pastry|confectionery"]${cravingFilter}(around:${radiusMeters},${validLat},${validLng});
      node["amenity"~"restaurant|cafe|fast_food|ice_cream"](around:${radiusMeters},${validLat},${validLng});
    );
    out 45;
  `;
  const overpassUrl = 'https://overpass-api.de/api/interpreter';

  try {
    const data = await fetchJson(overpassUrl, {
      method: 'POST',
      body: `data=${encodeURIComponent(overpassQuery)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    if (Array.isArray(data.elements)) {
      elements.push(...data.elements);
    }
  } catch (err) {
    console.warn('Overpass primary API delayed:', err.message);
  }

  // 3. Fallback general food search if empty
  if (elements.length === 0) {
    try {
      const delta = 0.12;
      const viewbox = `${validLng - delta},${validLat + delta},${validLng + delta},${validLat - delta}`;
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=restaurant&viewbox=${viewbox}&bounded=1&limit=30&addressdetails=1`;
      const nomResults = await fetchJson(nomUrl);
      if (Array.isArray(nomResults)) {
        elements = nomResults.map(item => ({
          id: item.place_id,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          tags: {
            name: item.display_name.split(',')[0],
            cuisine: item.type || 'Dining & Eats',
            'addr:street': item.address?.road || item.address?.suburb
          }
        }));
      }
    } catch (e) {
      console.warn('Nominatim general fallback failed:', e.message);
    }
  }

  if (elements.length === 0) {
    return [];
  }

  // Normalize place objects
  const places = elements
    .filter(el => el.tags && el.tags.name)
    .map(el => {
      const pLat = el.lat || validLat;
      const pLng = el.lon || validLng;
      const tags = el.tags || {};
      const distance = calculateDistanceKm(validLat, validLng, pLat, pLng);

      const cuisineTag = tags.cuisine || tags.amenity || tags.shop || primaryTerm || 'Dining & Eats';
      const address = [tags['addr:street'], tags['addr:housenumber'], tags['addr:suburb'] || tags['addr:city']]
        .filter(Boolean).join(', ') || `${distance} km away`;

      // Craving Relevance Match Scoring
      const nameLower = tags.name.toLowerCase();
      const cuisineLower = cuisineTag.toLowerCase();
      let cravingScore = 0;

      if (primaryTerm && (nameLower.includes(primaryTerm.toLowerCase()) || cuisineLower.includes(primaryTerm.toLowerCase()))) {
        cravingScore += 50; // Heavy bonus for exact craving match in restaurant name/cuisine!
      }
      for (const kw of cravingKeywords) {
        if (nameLower.includes(kw) || cuisineLower.includes(kw)) {
          cravingScore += 25;
        }
      }

      return {
        id: `osm-${el.id}`,
        name: tags.name,
        lat: pLat,
        lng: pLng,
        distanceKm: distance,
        address: address,
        cuisine: cuisineTag.replace(/;/g, ', '),
        cravingScore,
        openingHours: tags.opening_hours || '10:00 AM - 11:00 PM',
        phone: tags.phone || null,
        website: tags.website || null,
        dietary: [
          tags['diet:vegan'] === 'yes' ? 'Vegan' : null,
          tags['diet:vegetarian'] === 'yes' ? 'Vegetarian' : null,
          tags['diet:halal'] === 'yes' ? 'Halal' : null
        ].filter(Boolean),
        outdoorSeating: tags.outdoor_seating === 'yes',
        takeaway: tags.takeaway !== 'no',
        delivery: tags.delivery !== 'no',
        source: 'OpenStreetMap Live API'
      };
    });

  // Filter within 25 km radius
  const nearbyPlaces = places.filter(p => p.distanceKm <= 25);

  // Deduplicate by name
  const seen = new Set();
  const uniquePlaces = [];
  for (const p of nearbyPlaces) {
    const key = p.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniquePlaces.push(p);
    }
  }

  // SORT BY CRAVING MATCH SCORE FIRST (Highest match first), then distance second!
  return uniquePlaces.sort((a, b) => {
    if (b.cravingScore !== a.cravingScore) {
      return b.cravingScore - a.cravingScore; // Highest craving relevance first!
    }
    return a.distanceKm - b.distanceKm; // Nearest distance tiebreaker
  });
}
