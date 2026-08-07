import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Sparkles, Send, CheckCircle2 } from 'lucide-react';

export const QuizFlow = () => {
  const {
    currentQuestion,
    isQuizLoading,
    submitAnswer,
    submitCustomCravingDirectly
  } = useAppStore();

  const [customText, setCustomText] = useState('');
  const [selectedVal, setSelectedVal] = useState(null);

  if (isQuizLoading || !currentQuestion) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="biscuit-card p-8 rounded-3xl border border-biscuit-300 max-w-md w-full flex flex-col items-center gap-4 shadow-xl">
          <div className="relative">
            <div className="w-14 h-14 border-4 border-olive-200 border-t-olive-700 rounded-full animate-spin"></div>
            <Sparkles className="w-6 h-6 text-olive-600 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-olive-950">AI Concierge Curating...</h3>
            <p className="text-xs text-olive-700 mt-1">Personalizing options based on your cravings.</p>
          </div>
        </div>
      </div>
    );
  }

  const { questionNumber, totalSteps = 4, category, questionTitle, questionSubtitle, options = [], allowCustomInput } = currentQuestion;
  const progressPercent = Math.round((questionNumber / totalSteps) * 100);

  const handleSelectOption = (opt) => {
    setSelectedVal(opt.value);
    submitAnswer({
      questionNumber,
      category,
      questionTitle,
      selectedLabel: opt.label,
      selectedVal: opt.value
    });
    setSelectedVal(null);
    setCustomText('');
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customText.trim()) return;

    submitCustomCravingDirectly(customText.trim());
    setCustomText('');
    setSelectedVal(null);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8">
      <div className="max-w-2xl w-full biscuit-card rounded-3xl p-6 sm:p-10 border border-biscuit-300 shadow-xl relative">
        
        {/* Progress Bar Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold text-olive-800 mb-2 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-olive-600" /> Step {questionNumber} of {totalSteps}: {category}
            </span>
            <span>{progressPercent}% Complete</span>
          </div>
          <div className="w-full bg-biscuit-200 h-2 rounded-full overflow-hidden border border-biscuit-300">
            <div
              className="bg-olive-700 h-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Question Title & Subtitle */}
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-olive-950 tracking-tight">
            {questionTitle}
          </h2>
          {questionSubtitle && (
            <p className="text-olive-700 text-sm mt-1.5 leading-relaxed">
              {questionSubtitle}
            </p>
          )}
        </div>

        {/* Dynamic Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
          {options.map((opt, idx) => {
            const isSelected = selectedVal === opt.value;
            return (
              <button
                key={opt.value || idx}
                onClick={() => handleSelectOption(opt)}
                className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 group cursor-pointer ${
                  isSelected
                    ? 'bg-olive-100 border-olive-600 ring-2 ring-olive-600/30'
                    : 'bg-white border-biscuit-300 hover:border-olive-500 hover:bg-biscuit-50'
                }`}
              >
                <span className="text-2xl p-2 bg-biscuit-100 rounded-xl group-hover:scale-110 transition-transform shrink-0">
                  {opt.icon || '🍽️'}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-olive-950 text-sm group-hover:text-olive-700 transition-colors truncate">
                      {opt.label}
                    </h4>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-olive-700 shrink-0" />}
                  </div>
                  {opt.description && (
                    <p className="text-xs text-olive-700/80 mt-0.5 line-clamp-2">
                      {opt.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean Simple Custom Craving Input */}
        {allowCustomInput && (
          <div className="border-t border-biscuit-300 pt-5">
            <label className="block text-xs font-bold text-olive-800 uppercase tracking-wider mb-2">
              Or type your craving:
            </label>
            <form onSubmit={handleCustomSubmit} className="flex gap-2">
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="e.g. Biryani, Pizza, Ice cream, Momos..."
                className="flex-1 bg-white border border-biscuit-300 rounded-xl px-4 py-2.5 text-olive-900 placeholder-olive-400 focus:outline-none focus:border-olive-600 transition-all text-sm shadow-sm"
              />
              <button
                type="submit"
                disabled={!customText.trim()}
                className="olive-btn font-extrabold px-4.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-all text-sm shrink-0 shadow-sm cursor-pointer disabled:opacity-50"
              >
                <span>Search</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
