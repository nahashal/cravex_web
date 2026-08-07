import React from 'react';
import { useAppStore, parseInr } from '../store/useAppStore';
import { MapPin, Clock, Sparkles, Plus, Minus, Utensils, Award, Heart } from 'lucide-react';

export const RestaurantCard = ({ place, rank }) => {
  const { cart, addToCart, updateCartQuantity, favorites, toggleFavorite } = useAppStore();

  const isFavorite = favorites.includes(place.id);

  const getDishQuantityInCart = (dishName) => {
    const itemId = `${place.id}_${dishName.replace(/\s+/g, '_')}`;
    const cartItem = cart.find(item => item.id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  return (
    <div className="biscuit-card biscuit-card-hover rounded-3xl p-6 border border-biscuit-300 relative overflow-hidden group">
      
      {/* Top Rank Badge, Title & Heart Bookmark Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl olive-btn font-serif font-bold flex items-center justify-center text-sm shadow-sm">
            #{rank}
          </span>
          <div>
            <h3 className="text-xl font-serif font-extrabold text-olive-950 group-hover:text-olive-700 transition-colors flex items-center gap-2">
              {place.name}
            </h3>
            <div className="flex items-center gap-3 text-xs text-olive-700 mt-0.5 font-medium">
              <span className="flex items-center gap-1 text-olive-800 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-olive-600" /> {place.distanceKm} km away
              </span>
              <span>•</span>
              <span className="truncate max-w-[240px]">{place.address}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Heart Bookmark Toggle */}
          <button
            onClick={() => toggleFavorite(place.id)}
            className={`p-2 rounded-xl border transition-all ${
              isFavorite
                ? 'bg-rose-100 border-rose-300 text-rose-600'
                : 'bg-biscuit-100 border-biscuit-300 text-olive-600 hover:text-rose-600 hover:bg-rose-50'
            }`}
            title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-600' : ''}`} />
          </button>

          {/* Match Percentage Badge */}
          <div className="bg-olive-100 border border-olive-300 px-3 py-1.5 rounded-2xl flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-olive-700" />
            <span className="text-xs font-extrabold text-olive-900">
              {place.matchScore || 95}% Match
            </span>
          </div>
        </div>
      </div>

      {/* Tags Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="bg-biscuit-200 text-olive-900 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-biscuit-300">
          {place.cuisine}
        </span>
        <span className="bg-biscuit-200 text-amber-900 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-biscuit-300 flex items-center gap-1">
          <Clock className="w-3 h-3 text-amber-700" /> {place.estimatedDeliveryTimeMinutes || 25} mins
        </span>
        {place.dietary && place.dietary.map((d, i) => (
          <span key={i} className="bg-olive-100 text-olive-800 text-[11px] font-semibold px-2 py-0.5 rounded-md border border-olive-200">
            🌱 {d}
          </span>
        ))}
      </div>

      {/* Why Picked Box */}
      <div className="bg-biscuit-100 border border-biscuit-300 rounded-2xl p-3.5 mb-5 relative">
        <div className="flex items-start gap-2.5">
          <Award className="w-4 h-4 text-olive-700 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-olive-900 uppercase tracking-wider">
              Why Picked For You
            </h4>
            <p className="text-xs text-olive-800 mt-0.5 leading-relaxed font-medium">
              {place.whyPicked}
            </p>
          </div>
        </div>
      </div>

      {/* Matched Dishes List with Veg/Non-Veg Badges & Quantity Control */}
      <div>
        <h4 className="text-xs font-bold text-olive-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Utensils className="w-3.5 h-3.5 text-olive-700" /> Recommended Matching Dishes
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {place.matchedDishes && place.matchedDishes.map((dish, i) => {
            const qty = getDishQuantityInCart(dish.name);
            const itemId = `${place.id}_${dish.name.replace(/\s+/g, '_')}`;
            const priceVal = dish.price ? (dish.price.includes('₹') ? dish.price : `₹${parseInr(dish.price)}`) : `₹199`;

            // Veg/Non-Veg indicator detection
            const isNonVeg = dish.name.toLowerCase().includes('chicken') ||
                             dish.name.toLowerCase().includes('mutton') ||
                             dish.name.toLowerCase().includes('fish') ||
                             dish.name.toLowerCase().includes('egg') ||
                             dish.name.toLowerCase().includes('meat');

            return (
              <div key={i} className="bg-white border border-biscuit-300 rounded-2xl p-3.5 flex items-center justify-between gap-3 hover:border-olive-400 transition-all shadow-sm">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Standard Indian Veg/Non-Veg Indicator */}
                    <span className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center p-0.5 shrink-0 ${
                      isNonVeg ? 'border-amber-800' : 'border-emerald-700'
                    }`} title={isNonVeg ? 'Non-Vegetarian' : 'Vegetarian'}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isNonVeg ? 'bg-amber-800' : 'bg-emerald-700'
                      }`}></span>
                    </span>

                    <h5 className="text-sm font-bold text-olive-950 truncate">{dish.name}</h5>
                    {dish.badge && (
                      <span className="text-[10px] bg-olive-100 text-olive-800 font-bold px-1.5 py-0.5 rounded border border-olive-200">
                        {dish.badge}
                      </span>
                    )}
                  </div>
                  {dish.description && (
                    <p className="text-[11px] text-olive-700/80 mt-0.5 line-clamp-1">{dish.description}</p>
                  )}
                  <span className="text-xs font-extrabold text-olive-900 mt-1 block">{priceVal}</span>
                </div>

                {/* Add to Cart / Unit Quantity Controls */}
                {qty > 0 ? (
                  <div className="flex items-center gap-1.5 bg-olive-100 border border-olive-300 rounded-xl p-1 shrink-0">
                    <button
                      onClick={() => updateCartQuantity(itemId, -1)}
                      className="w-6 h-6 rounded-lg bg-biscuit-200 hover:bg-biscuit-300 text-olive-900 flex items-center justify-center text-xs font-bold"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-extrabold text-olive-900">{qty}</span>
                    <button
                      onClick={() => updateCartQuantity(itemId, 1)}
                      className="w-6 h-6 rounded-lg olive-btn text-white flex items-center justify-center text-xs font-bold"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => addToCart(place, dish)}
                    className="olive-btn font-extrabold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1 shrink-0 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>ADD</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
