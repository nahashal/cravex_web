import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Send, Sparkles, MessageSquare, Bot, User } from 'lucide-react';

export const ChatRefinement = () => {
  const {
    recommendationData,
    refinementHistory,
    isRefining,
    submitRefinement
  } = useAppStore();

  const [promptText, setPromptText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  if (!recommendationData) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!promptText.trim() || isRefining) return;
    submitRefinement(promptText.trim());
    setPromptText('');
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 p-4 pointer-events-none">
      <div className="max-w-3xl mx-auto pointer-events-auto">
        <div className="biscuit-card border border-biscuit-300 rounded-2xl shadow-xl overflow-hidden">
          
          {/* Chat Expansion Header */}
          {refinementHistory.length > 0 && (
            <div className="px-4 py-2 bg-biscuit-100 border-b border-biscuit-300 flex items-center justify-between">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-xs font-bold text-olive-900 flex items-center gap-1.5 hover:text-olive-700 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-olive-700" />
                <span>Craving Refinement History ({refinementHistory.length} messages)</span>
              </button>
            </div>
          )}

          {/* History Message Thread */}
          {isExpanded && refinementHistory.length > 0 && (
            <div className="max-h-48 overflow-y-auto p-4 space-y-3 bg-biscuit-50 text-xs">
              {refinementHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-xl p-3 ${
                      msg.sender === 'user'
                        ? 'olive-btn text-white font-medium'
                        : 'bg-white border border-biscuit-300 text-olive-900 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-1 font-bold text-[10px] opacity-80 mb-0.5">
                      {msg.sender === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3 text-olive-700" />}
                      <span>{msg.sender === 'user' ? 'You' : 'CraveX AI'}</span>
                    </div>
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Refinement Prompt Bar */}
          <form onSubmit={handleSubmit} className="p-2.5 sm:p-3 flex items-center gap-2 bg-[#FAF8F4]">
            <div className="relative flex-1">
              <Sparkles className="w-4 h-4 text-olive-600 absolute left-3.5 top-3 animate-pulse" />
              <input
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                disabled={isRefining}
                placeholder="Refine craving... (e.g. 'under ₹200', 'closer distance', 'spicier options')"
                className="w-full bg-white border border-biscuit-300 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-olive-900 placeholder-olive-400 focus:outline-none focus:border-olive-600 transition-all shadow-sm"
              />
            </div>

            <button
              type="submit"
              disabled={!promptText.trim() || isRefining}
              className="olive-btn font-extrabold px-4 py-2.5 rounded-xl flex items-center gap-1.5 text-xs transition-all shrink-0 shadow-md"
            >
              {isRefining ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span className="hidden sm:inline">Refining...</span>
                </>
              ) : (
                <>
                  <span>Refine</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};
