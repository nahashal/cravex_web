/**
 * RAG Vector Store & Retrieval Engine for CraveX
 * Grounding AI recommendations strictly in real live-fetched restaurant entities.
 */

function tokenize(text) {
  if (!text) return [];
  return text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 1);
}

export class VectorStore {
  constructor() {
    this.documents = [];
    this.vocabulary = new Set();
    this.idfMap = new Map();
  }

  /**
   * Index live restaurant data into the vector store
   */
  indexLivePlaces(places) {
    this.documents = [];
    this.vocabulary = new Set();
    this.idfMap = new Map();

    if (!places || places.length === 0) return;

    // Build document objects with text representations
    places.forEach((place, index) => {
      const fullText = [
        place.name,
        place.cuisine,
        place.address,
        place.dietary ? place.dietary.join(' ') : '',
        place.outdoorSeating ? 'outdoor seating terrace garden' : '',
        place.takeaway ? 'takeaway fast service quick pickup' : '',
        place.delivery ? 'home delivery' : '',
        `${place.distanceKm} km away nearby local`
      ].join(' ');

      const tokens = tokenize(fullText);
      tokens.forEach(token => this.vocabulary.add(token));

      this.documents.push({
        id: place.id || index,
        raw: place,
        tokens: tokens,
        tfMap: this.computeTF(tokens)
      });
    });

    this.computeIDF();
  }

  computeTF(tokens) {
    const tf = new Map();
    const total = tokens.length || 1;
    for (const t of tokens) {
      tf.set(t, (tf.get(t) || 0) + 1 / total);
    }
    return tf;
  }

  computeIDF() {
    const N = this.documents.length;
    if (N === 0) return;

    for (const term of this.vocabulary) {
      let docFreq = 0;
      for (const doc of this.documents) {
        if (doc.tfMap.has(term)) docFreq++;
      }
      // IDF formula with smoothing
      const idf = Math.log(1 + (N / (1 + docFreq)));
      this.idfMap.set(term, idf);
    }
  }

  getVector(tfMap) {
    const vector = [];
    for (const term of this.vocabulary) {
      const tf = tfMap.get(term) || 0;
      const idf = this.idfMap.get(term) || 0;
      vector.push(tf * idf);
    }
    return vector;
  }

  cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Performs RAG Vector Retrieval to return top grounded candidate places matching query string
   */
  search(queryText, topK = 10) {
    if (!queryText || this.documents.length === 0) {
      return this.documents.slice(0, topK).map(d => d.raw);
    }

    const queryTokens = tokenize(queryText);
    const queryTF = this.computeTF(queryTokens);
    const queryVec = this.getVector(queryTF);

    const scored = this.documents.map(doc => {
      const docVec = this.getVector(doc.tfMap);
      let sim = this.cosineSimilarity(queryVec, docVec);

      // Boost score heavily for craving relevance and distance proximity
      const cravingBonus = (doc.raw.cravingScore || 0) * 0.05;
      const distBonus = Math.max(0, 0.3 - (doc.raw.distanceKm * 0.05));
      sim += cravingBonus + distBonus;

      return {
        place: doc.raw,
        score: sim
      };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK).map(s => s.place);
  }

  /**
   * Formats retrieved real place context for direct injection into AI prompts
   */
  formatContextForRAG(places) {
    if (!places || places.length === 0) {
      return "NO_REAL_RESTAURANTS_AVAILABLE";
    }

    return places.map((p, idx) => {
      return `[REAL RESTAURANT ${idx + 1}]
ID: ${p.id}
Name: ${p.name}
Cuisine / Style: ${p.cuisine}
Distance from User: ${p.distanceKm} km
Address / Location: ${p.address}
Dietary Options: ${p.dietary ? p.dietary.join(', ') : 'Standard'}
Features: ${p.outdoorSeating ? 'Outdoor Seating, ' : ''}${p.takeaway ? 'Takeaway, ' : ''}${p.delivery ? 'Delivery' : ''}
Open Hours: ${p.openingHours || 'Open standard hours'}
Source Data: ${p.source}
----------------------------------------`;
    }).join('\n');
  }
}

export const vectorStore = new VectorStore();
