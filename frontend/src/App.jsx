import React from 'react';
import { useAppStore } from './store/useAppStore';
import { Navbar } from './components/Navbar';
import { Onboarding } from './components/Onboarding';
import { QuizFlow } from './components/QuizFlow';
import { RecommendationList } from './components/RecommendationList';
import { ChatRefinement } from './components/ChatRefinement';
import { SkeletonLoader } from './components/SkeletonLoader';
import { CartDrawer } from './components/CartDrawer';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export function App() {
  const {
    onboardingComplete,
    quizComplete,
    isRecommending,
    loadingMessage,
    errorMessage,
    orderNotification,
    clearOrderNotification
  } = useAppStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E8] text-[#28362A] font-sans antialiased relative selection:bg-olive-700 selection:text-biscuit-50">
      
      {/* Navbar Header */}
      <Navbar />

      {/* Toast Notification Banner */}
      {orderNotification && (
        <div className="fixed top-16 inset-x-0 z-50 flex justify-center px-4 pointer-events-none animate-fade-in">
          <div className={`px-5 py-3 rounded-2xl shadow-xl border flex items-center gap-3 pointer-events-auto text-xs sm:text-sm font-bold max-w-md ${
            orderNotification.type === 'info'
              ? 'bg-biscuit-100 border-biscuit-300 text-olive-950'
              : 'olive-btn border-olive-600 text-white shadow-olive-950/20'
          }`}>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="flex-1">{orderNotification.text}</span>
            <button
              onClick={clearOrderNotification}
              className="p-1 rounded-lg hover:bg-black/10 text-current transition-colors ml-2"
              title="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Global Error Banner */}
      {errorMessage && (
        <div className="bg-rose-100 border-b border-rose-300 text-rose-900 px-4 py-2.5 text-center text-xs font-bold flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-700" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main View Router */}
      <main className="flex-1 max-w-7xl w-full mx-auto">
        {!onboardingComplete ? (
          <Onboarding />
        ) : !quizComplete ? (
          <QuizFlow />
        ) : isRecommending ? (
          <SkeletonLoader message={loadingMessage} />
        ) : (
          <>
            <RecommendationList />
            <ChatRefinement />
          </>
        )}
      </main>

      {/* Cart & Active Orders Modals */}
      <CartDrawer />
      <OrderTrackerModal />

      {/* Footer */}
      <footer className="border-t border-biscuit-300 py-6 text-center text-xs text-olive-700 font-medium">
        <p>CraveX Food Concierge • Crave it. Get it.</p>
      </footer>
    </div>
  );
}

export default App;
