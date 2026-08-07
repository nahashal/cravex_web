import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { MapPin, Sparkles, RotateCcw, ShoppingBag, Clock } from 'lucide-react';

export const Navbar = () => {
  const {
    userProfile,
    onboardingComplete,
    startNewCravingQuiz,
    cart,
    toggleCartDrawer,
    placedOrders,
    toggleOrdersModal
  } = useAppStore();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = placedOrders.filter(o => o.status !== 'Cancelled').length;

  return (
    <header className="sticky top-0 z-40 olive-header px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand & Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={startNewCravingQuiz}>
          <img 
            src="/logo.jpg" 
            alt="CraveX Logo" 
            className="w-10 h-10 object-contain rounded-xl border border-olive-700/20 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-2xl tracking-tight text-olive-950">
                CraveX
              </span>
              <span className="text-[10px] font-bold tracking-wider uppercase bg-olive-100 text-olive-800 px-2 py-0.5 rounded-full border border-olive-200 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-olive-600" /> Concierge
              </span>
            </div>
            <p className="text-[10px] text-olive-700 font-semibold tracking-widest uppercase -mt-0.5">
              Crave it. Get it.
            </p>
          </div>
        </div>

        {/* Location & Controls */}
        {onboardingComplete && (
          <div className="flex items-center gap-2.5">
            {/* Geolocation Status Badge */}
            <div className="hidden sm:flex items-center gap-1.5 bg-biscuit-200/80 text-olive-900 border border-biscuit-300 px-3 py-1.5 rounded-full text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5 text-olive-700" />
              <span className="max-w-[150px] truncate">{userProfile.locationName || 'Near You'}</span>
            </div>

            {/* Active Orders Trigger */}
            {placedOrders.length > 0 && (
              <button
                onClick={toggleOrdersModal}
                className="flex items-center gap-1.5 bg-biscuit-100 hover:bg-biscuit-200 text-olive-900 border border-biscuit-300 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all"
              >
                <Clock className="w-3.5 h-3.5 text-amber-700" />
                <span className="hidden md:inline">Orders</span>
                {activeOrdersCount > 0 && (
                  <span className="bg-amber-600 text-white text-[10px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                    {activeOrdersCount}
                  </span>
                )}
              </button>
            )}

            {/* Cart Trigger Button */}
            <button
              onClick={toggleCartDrawer}
              className="flex items-center gap-1.5 olive-btn font-extrabold px-4 py-1.5 rounded-xl text-xs transition-all relative"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              {totalCartCount > 0 && (
                <span className="bg-biscuit-100 text-olive-900 text-[11px] font-extrabold px-1.5 py-0.2 rounded-full ml-0.5">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Restart Craving Quiz Button (Starts Quiz Directly) */}
            <button
              onClick={startNewCravingQuiz}
              className="flex items-center gap-1.5 bg-biscuit-100 hover:bg-biscuit-200 text-olive-800 border border-biscuit-300 p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold transition-all"
              title="Take a new craving quiz"
            >
              <RotateCcw className="w-3.5 h-3.5 text-olive-700" />
              <span className="hidden lg:inline">New Craving</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
