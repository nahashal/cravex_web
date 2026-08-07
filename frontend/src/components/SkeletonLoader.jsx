import React from 'react';
import { Sparkles } from 'lucide-react';

export const SkeletonLoader = ({ message = 'AI Recommendation in progress...' }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Processing Header */}
      <div className="biscuit-card p-6 rounded-3xl border border-biscuit-300 text-center relative overflow-hidden shadow-lg">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 bg-olive-100 rounded-2xl border border-olive-300 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-olive-700 animate-spin" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-olive-950">
              {message}
            </h3>
            <p className="text-xs text-olive-700 mt-1 max-w-md mx-auto">
              Scanning local dining options and matching your craving preferences.
            </p>
          </div>
        </div>
      </div>

      {/* Skeleton Restaurant Cards */}
      <div className="space-y-4">
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="biscuit-card p-6 rounded-3xl border border-biscuit-300 space-y-4 skeleton-shimmer">
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <div className="h-6 bg-biscuit-200 rounded-lg w-2/5"></div>
                <div className="h-4 bg-biscuit-200/60 rounded-md w-1/4"></div>
              </div>
              <div className="h-8 bg-olive-100 border border-olive-200 rounded-full w-20"></div>
            </div>
            <div className="h-12 bg-biscuit-200/50 rounded-xl w-full"></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="h-16 bg-biscuit-200/40 rounded-xl"></div>
              <div className="h-16 bg-biscuit-200/40 rounded-xl"></div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
