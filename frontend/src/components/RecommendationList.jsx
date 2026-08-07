import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { RestaurantCard } from './RestaurantCard';
import { Sparkles, Brain, ChevronDown, ChevronUp, MapPin, RefreshCw, AlertCircle, Search, X, Heart } from 'lucide-react';

export const RecommendationList = () => {
  const {
    recommendationData,
    emptyStateMessage,
    userProfile,
    resetSession,
    fetchRecommendations,
    activeFilter,
    setActiveFilter,
    searchQuery,
    setSearchQuery,
    favorites,
    submitCustomCravingDirectly
  } = useAppStore();

  const [showReasoning, setShowReasoning] = useState(true);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery || !searchQuery.trim()) return;
    submitCustomCravingDirectly(searchQuery.trim());
  };

  const handleFilterClick = (chipId) => {
    if (activeFilter === chipId) {
      setActiveFilter('all'); // Toggle off back to all
    } else {
      setActiveFilter(chipId);
    }
  };

  if (emptyStateMessage) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="biscuit-card p-8 sm:p-12 rounded-3xl border border-rose-300 space-y-5">
          <div className="w-14 h-14 bg-rose-100 rounded-2xl border border-rose-200 flex items-center justify-center mx-auto text-rose-700">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-xl font-serif font-bold text-olive-950">No Restaurants Found Nearby</h3>
            <p className="text-sm text-olive-700 mt-2 max-w-lg mx-auto">
              {emptyStateMessage}
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={resetSession}
              className="olive-btn font-extrabold text-sm px-5 py-2.5 rounded-xl flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Change Delivery Location</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!recommendationData) return null;

  const { matchedRestaurants = [], aiReasoning } = recommendationData;

  // Filter & Search Logic
  const filteredRestaurants = matchedRestaurants.filter(place => {
    // 1. Text Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = place.name?.toLowerCase().includes(q);
      const cuisineMatch = place.cuisine?.toLowerCase().includes(q);
      const dishMatch = place.matchedDishes?.some(d =>
        d.name?.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q)
      );
      if (!nameMatch && !cuisineMatch && !dishMatch) return false;
    }

    // 2. Active Filter Chips
    if (activeFilter === 'veg') {
      const hasVegDish = place.matchedDishes?.some(d => d.isVeg === true || (!d.name.toLowerCase().includes('chicken') && !d.name.toLowerCase().includes('mutton') && !d.name.toLowerCase().includes('fish') && !d.name.toLowerCase().includes('egg')));
      const hasVegTag = place.dietary?.some(tag => tag.toLowerCase().includes('veg'));
      if (!hasVegDish && !hasVegTag) return false;
    } else if (activeFilter === 'fast') {
      const eta = place.estimatedDeliveryTimeMinutes || Math.max(15, Math.round(place.distanceKm * 6 + 10));
      if (eta > 30) return false; // Max 30 mins delivery threshold
    } else if (activeFilter === 'top') {
      const score = place.matchScore || 90;
      if (score < 88) return false;
    } else if (activeFilter === 'favorites') {
      if (!favorites.includes(place.id)) return false;
    }

    return true;
  });

  const filterChips = [
    { id: 'all', label: 'All Picks' },
    { id: 'veg', label: '🌱 Pure Veg' },
    { id: 'fast', label: '⚡ Fast Delivery (≤30m)' },
    { id: 'top', label: '⭐ Top Match (88%+)' },
    { id: 'favorites', label: `❤️ Favorites (${favorites.length})` }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 pb-28">
      
      {/* Top Header Card */}
      <div className="biscuit-card p-6 rounded-3xl border border-biscuit-300">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-olive-800 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-olive-600" /> Top Recommendations
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-olive-950">
              Shortlisted for <span className="olive-gradient-text">{userProfile.name || 'You'}</span>
            </h2>
            <p className="text-xs text-olive-700 mt-1 flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-olive-600" />
              <span>Evaluated real restaurants near {userProfile.locationName}</span>
            </p>
          </div>

          <button
            onClick={() => fetchRecommendations()}
            className="flex items-center gap-1.5 bg-biscuit-100 hover:bg-biscuit-200 text-olive-900 font-bold px-3.5 py-2 rounded-xl text-xs border border-biscuit-300 transition-all shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-olive-700" />
            <span>Refresh Picks</span>
          </button>
        </div>

        {/* AI Reasoning Drawer Toggle */}
        {aiReasoning && (
          <div className="mt-5 border-t border-biscuit-300 pt-4">
            <button
              onClick={() => setShowReasoning(!showReasoning)}
              className="w-full flex items-center justify-between text-xs font-bold text-olive-900 hover:text-olive-700 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-olive-700" />
                <span>Why These Were Shortlisted</span>
              </span>
              {showReasoning ? <ChevronUp className="w-4 h-4 text-olive-700" /> : <ChevronDown className="w-4 h-4 text-olive-600" />}
            </button>

            {showReasoning && (
              <div className="mt-3 bg-white border border-biscuit-300 rounded-2xl p-4 text-xs text-olive-800 leading-relaxed font-sans shadow-xs">
                <p>{aiReasoning}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Clean Active Search & Filter Chips Bar */}
      <div className="space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-olive-500 absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes or restaurants (e.g. Biryani, Pizza, Momos, Ice cream...)"
              className="w-full bg-white border border-biscuit-300 rounded-2xl pl-11 pr-10 py-3 text-sm text-olive-900 placeholder-olive-400 focus:outline-none focus:border-olive-600 shadow-xs transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3.5 text-olive-400 hover:text-olive-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={!searchQuery.trim()}
            className="olive-btn font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center gap-1.5 transition-all shrink-0 shadow-xs disabled:opacity-50"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Craving</span>
          </button>
        </form>

        {/* Interactive Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {filterChips.map(chip => {
            const isActive = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => handleFilterClick(chip.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                  isActive
                    ? 'olive-btn border-olive-700 text-white shadow-xs scale-105'
                    : 'bg-white text-olive-800 border-biscuit-300 hover:bg-biscuit-100 hover:border-olive-400'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* List of Ranked Real Restaurants */}
      {filteredRestaurants.length === 0 ? (
        <div className="biscuit-card p-8 rounded-3xl text-center text-olive-700 space-y-3">
          <p className="font-serif font-bold text-olive-950 text-base">
            {activeFilter === 'favorites' ? 'No Saved Favorites Yet' : 'No Places Match Active Filter'}
          </p>
          <p className="text-xs text-olive-600 max-w-md mx-auto">
            {activeFilter === 'favorites'
              ? 'Click the heart icon ❤️ on any restaurant card to save your favorite spots.'
              : `No restaurants match filter "${activeFilter}" or search "${searchQuery}".`
            }
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <button
              onClick={() => { setActiveFilter('all'); setSearchQuery(''); }}
              className="olive-btn font-extrabold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5"
            >
              <span>Show All ({matchedRestaurants.length}) Places</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredRestaurants.map((place, idx) => (
            <RestaurantCard key={place.id || idx} place={place} rank={idx + 1} />
          ))}
        </div>
      )}

    </div>
  );
};
