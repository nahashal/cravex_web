import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Navigation, Sparkles, ShieldCheck, Phone, User } from 'lucide-react';

export const Onboarding = () => {
  const { setUserProfile, completeOnboarding, fetchNextQuestion } = useAppStore();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);

  const handleGeolocation = (e) => {
    e?.preventDefault();
    if (!mobile.trim() || mobile.length < 10) {
      setLocationError('Please enter a valid 10-digit mobile number to proceed.');
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          const locationName = data.address?.suburb || data.address?.city || data.address?.town || data.display_name?.split(',')[0] || 'Current Location';

          setUserProfile({
            name: name.trim() || 'Foodie',
            mobile: mobile.trim(),
            lat: latitude,
            lng: longitude,
            locationName: locationName
          });

          completeOnboarding();
          fetchNextQuestion();
        } catch (err) {
          setUserProfile({
            name: name.trim() || 'Foodie',
            mobile: mobile.trim(),
            lat: latitude,
            lng: longitude,
            locationName: `Coords (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`
          });
          completeOnboarding();
          fetchNextQuestion();
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('Location permission denied. Please enable location access in browser settings to discover nearby restaurants.');
        } else {
          setLocationError('Unable to retrieve location. Please try again.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8">
      <div className="max-w-xl w-full biscuit-card rounded-3xl p-6 sm:p-10 border border-biscuit-300 shadow-xl relative overflow-hidden">
        
        {/* Ambient background accent */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-olive-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Hero Branding Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-olive-100 text-olive-800 border border-olive-200 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5 text-olive-600" /> AI Craving Concierge
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-olive-950 tracking-tight">
            Welcome to CraveX
          </h1>
          <p className="text-olive-700/80 text-sm sm:text-base mt-2 max-w-md mx-auto leading-relaxed">
            Enter your details to discover personalized food recommendations from real restaurants near you.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleGeolocation} className="space-y-5">
          
          {/* User Name Input */}
          <div>
            <label className="block text-xs font-bold text-olive-900 uppercase tracking-wider mb-2">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-olive-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Sharma"
                className="w-full bg-white border border-biscuit-300 rounded-xl pl-10 pr-4 py-3 text-olive-900 placeholder-olive-400 focus:outline-none focus:border-olive-600 focus:ring-1 focus:ring-olive-600 transition-all text-sm shadow-sm"
              />
            </div>
          </div>

          {/* Mobile Number Input */}
          <div>
            <label className="block text-xs font-bold text-olive-900 uppercase tracking-wider mb-2">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-olive-500 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile number (e.g. 9876543210)"
                className="w-full bg-white border border-biscuit-300 rounded-xl pl-10 pr-4 py-3 text-olive-900 placeholder-olive-400 focus:outline-none focus:border-olive-600 focus:ring-1 focus:ring-olive-600 transition-all text-sm shadow-sm font-mono tracking-wide"
              />
            </div>
          </div>

          {/* Geolocation Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLocating || !name.trim() || mobile.length < 10}
              className="w-full olive-btn font-extrabold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all text-sm disabled:opacity-50 shadow-md"
            >
              {isLocating ? (
                <>
                  <div className="w-4 h-4 border-2 border-biscuit-100/30 border-t-biscuit-100 rounded-full animate-spin"></div>
                  <span>Detecting your position...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4" />
                  <span>Use My Current Location & Continue</span>
                </>
              )}
            </button>
          </div>

          {/* Location Error Alert */}
          {locationError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs flex items-center gap-2 font-medium">
              <span className="text-base">⚠️</span>
              <span>{locationError}</span>
            </div>
          )}

          {/* Security Note */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-olive-600 font-medium pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-olive-700" />
            <span>Used for order updates & live geolocation delivery matching</span>
          </div>

        </form>

      </div>
    </div>
  );
};
