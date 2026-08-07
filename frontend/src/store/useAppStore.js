import { create } from 'zustand';

export const parseInr = (priceStr) => {
  if (!priceStr) return 199;
  if (typeof priceStr === 'number') return priceStr;
  const match = String(priceStr).replace(/[^\d.]/g, '');
  return parseFloat(match) || 199;
};

export const useAppStore = create((set, get) => ({
  // User Profile & Location
  userProfile: {
    name: 'Foodie',
    mobile: '',
    locationName: 'Detecting Location...',
    lat: null,
    lng: null
  },
  onboardingComplete: false,

  // Quiz State
  quizStep: 1,
  quizHistory: [],
  currentQuestion: null,
  isQuizLoading: false,
  quizComplete: false,

  // Recommendation State
  isRecommending: false,
  loadingMessage: 'Finding best places near you...',
  recommendationData: null,
  emptyStateMessage: null,

  // Simple Clean Filters & Search
  activeFilter: 'all',
  searchQuery: '',
  favorites: [],

  // Cart & Order System
  cart: [],
  isCartOpen: false,
  placedOrders: [],
  isOrdersOpen: false,
  selectedPaymentMethod: 'upi',
  orderNotification: null,

  // Refinement Chat State
  refinementHistory: [],
  isRefining: false,

  // Error State
  errorMessage: null,

  // Profile Actions
  setUserProfile: (profile) => set(state => ({
    userProfile: { ...state.userProfile, ...profile }
  })),

  completeOnboarding: () => set({ onboardingComplete: true }),

  // Resets entire app back to onboarding
  resetSession: () => set({
    onboardingComplete: false,
    quizStep: 1,
    quizHistory: [],
    currentQuestion: null,
    quizComplete: false,
    recommendationData: null,
    emptyStateMessage: null,
    refinementHistory: [],
    errorMessage: null,
    activeFilter: 'all',
    searchQuery: ''
  }),

  // Starts a NEW Craving Quiz directly without logging out or re-entering profile details
  startNewCravingQuiz: () => {
    set({
      quizStep: 1,
      quizHistory: [],
      quizComplete: false,
      recommendationData: null,
      emptyStateMessage: null,
      refinementHistory: [],
      errorMessage: null,
      activeFilter: 'all',
      searchQuery: ''
    });
    get().fetchNextQuestion();
  },

  // Drawer & Modal Toggles
  toggleCartDrawer: () => set(state => ({ isCartOpen: !state.isCartOpen })),
  toggleOrdersModal: () => set(state => ({ isOrdersOpen: !state.isOrdersOpen })),
  setPaymentMethod: (method) => set({ selectedPaymentMethod: method }),

  // Filters & Favorites
  setActiveFilter: (filter) => set({ activeFilter: filter }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  toggleFavorite: (placeId) => set(state => {
    const isFav = state.favorites.includes(placeId);
    const updated = isFav
      ? state.favorites.filter(id => id !== placeId)
      : [...state.favorites, placeId];
    return { favorites: updated };
  }),

  // Notification Toast Auto-Dismiss
  showToastNotification: (text, type = 'success') => {
    set({ orderNotification: { text, type } });
    setTimeout(() => {
      const current = get().orderNotification;
      if (current && current.text === text) {
        set({ orderNotification: null });
      }
    }, 3000);
  },

  clearOrderNotification: () => set({ orderNotification: null }),

  // Direct Craving Input (Bypasses remaining quiz steps)
  submitCustomCravingDirectly: (customCravingText) => {
    const { quizHistory } = get();
    const customPayload = {
      questionNumber: quizHistory.length + 1,
      category: "Direct Craving",
      questionTitle: "User Custom Craving",
      selectedLabel: customCravingText,
      selectedVal: `custom_${customCravingText.toLowerCase().replace(/\s+/g, '_')}`
    };
    const updatedHistory = [...quizHistory, customPayload];

    set({
      quizHistory: updatedHistory,
      quizComplete: true,
      isQuizLoading: false
    });
    get().fetchRecommendations(updatedHistory);
  },

  // Cart Operations
  addToCart: (place, dish) => {
    const { cart } = get();
    const itemId = `${place.id}_${dish.name.replace(/\s+/g, '_')}`;
    const priceNum = parseInr(dish.price);

    const existingIndex = cart.findIndex(item => item.id === itemId);
    let updatedCart;

    if (existingIndex >= 0) {
      updatedCart = cart.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updatedCart = [
        ...cart,
        {
          id: itemId,
          placeId: place.id,
          placeName: place.name,
          dishName: dish.name,
          description: dish.description || '',
          priceNumeric: priceNum,
          priceString: `₹${priceNum}`,
          badge: dish.badge || 'Recommended',
          isVeg: dish.isVeg !== undefined ? dish.isVeg : !dish.name.toLowerCase().includes('chicken') && !dish.name.toLowerCase().includes('mutton') && !dish.name.toLowerCase().includes('fish'),
          quantity: 1,
          estimatedDeliveryTimeMinutes: place.estimatedDeliveryTimeMinutes || 25
        }
      ];
    }

    set({
      cart: updatedCart,
      isCartOpen: true
    });
    get().showToastNotification(`Added "${dish.name}" to cart`, 'success');
  },

  updateCartQuantity: (itemId, delta) => {
    const { cart } = get();
    const updatedCart = cart.map(item => {
      if (item.id === itemId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean);

    set({ cart: updatedCart });
  },

  removeFromCart: (itemId) => {
    const { cart } = get();
    set({ cart: cart.filter(item => item.id !== itemId) });
  },

  clearCart: () => set({ cart: [] }),

  // Order Placement & Cancellation
  placeOrder: () => {
    const { cart, placedOrders, selectedPaymentMethod, userProfile } = get();
    if (cart.length === 0) return;

    const subtotal = cart.reduce((sum, item) => sum + (item.priceNumeric * item.quantity), 0);
    const deliveryFee = 35;
    const gstTax = Math.round(subtotal * 0.05);
    const grandTotal = subtotal + deliveryFee + gstTax;

    const paymentLabels = {
      upi: 'UPI (GPay / PhonePe)',
      card: 'Credit / Debit Card',
      netbanking: 'Net Banking',
      cod: 'Cash on Delivery'
    };

    const newOrder = {
      orderId: `CRX-${Math.floor(100000 + Math.random() * 900000)}`,
      restaurantName: cart[0].placeName,
      customerName: userProfile.name || 'Customer',
      customerMobile: userProfile.mobile || '',
      items: [...cart],
      subtotal,
      deliveryFee,
      gstTax,
      grandTotal,
      paymentMethod: paymentLabels[selectedPaymentMethod] || 'UPI',
      status: 'Preparing',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estimatedDeliveryTimeMinutes: Math.max(...cart.map(i => i.estimatedDeliveryTimeMinutes || 25))
    };

    set({
      placedOrders: [newOrder, ...placedOrders],
      cart: [],
      isCartOpen: false,
      isOrdersOpen: true
    });

    get().showToastNotification(`Order #${newOrder.orderId} placed successfully!`, 'success');
  },

  cancelOrder: (orderId) => {
    const { placedOrders } = get();
    const targetOrder = placedOrders.find(o => o.orderId === orderId);
    const updatedOrders = placedOrders.map(order => {
      if (order.orderId === orderId) {
        return {
          ...order,
          status: 'Cancelled',
          cancelledAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      }
      return order;
    });

    set({ placedOrders: updatedOrders });
    get().showToastNotification(`Order #${orderId} cancelled. Refund of ₹${targetOrder?.grandTotal || 0} initiated.`, 'info');
  },

  // Quiz Fetching
  fetchNextQuestion: async () => {
    set({ isQuizLoading: true, errorMessage: null });
    try {
      const { userProfile, quizHistory } = get();
      const res = await fetch('/api/quiz/next-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userProfile, quizHistory })
      });
      const data = await res.json();
      if (res.ok) {
        set({ currentQuestion: data, isQuizLoading: false });
      } else {
        throw new Error(data.error || 'Failed to fetch quiz question');
      }
    } catch (err) {
      console.error('Error fetching quiz question:', err);
      set({
        errorMessage: err.message,
        isQuizLoading: false
      });
    }
  },

  submitAnswer: async (answerPayload) => {
    const { quizHistory } = get();
    const updatedHistory = [...quizHistory, answerPayload];

    set({ quizHistory: updatedHistory });

    if (updatedHistory.length >= 4) {
      set({ quizComplete: true, isQuizLoading: false });
      get().fetchRecommendations(updatedHistory);
    } else {
      get().fetchNextQuestion();
    }
  },

  // Recommendations
  fetchRecommendations: async (answers = null) => {
    const { userProfile, quizHistory } = get();
    const activeAnswers = answers || quizHistory;

    set({
      isRecommending: true,
      loadingMessage: 'Finding best places near you...',
      errorMessage: null,
      emptyStateMessage: null
    });

    try {
      setTimeout(() => {
        if (get().isRecommending) set({ loadingMessage: 'Matching your craving preferences...' });
      }, 900);

      setTimeout(() => {
        if (get().isRecommending) set({ loadingMessage: 'Curating top food recommendations...' });
      }, 1800);

      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile,
          quizAnswers: activeAnswers
        })
      });

      const data = await res.json();

      if (res.ok) {
        if (data.emptyState) {
          set({
            emptyStateMessage: data.message,
            recommendationData: null,
            isRecommending: false
          });
        } else {
          set({
            recommendationData: data,
            emptyStateMessage: null,
            isRecommending: false
          });
        }
      } else {
        throw new Error(data.error || 'Failed to get recommendations.');
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      set({
        errorMessage: err.message,
        isRecommending: false
      });
    }
  },

  // Refinement
  submitRefinement: async (promptText) => {
    if (!promptText || !promptText.trim()) return;

    const { userProfile, quizHistory, recommendationData, refinementHistory } = get();
    const newChat = [...refinementHistory, { sender: 'user', text: promptText, timestamp: new Date() }];

    set({
      refinementHistory: newChat,
      isRefining: true
    });

    try {
      const res = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile,
          previousSession: { quizAnswers: quizHistory, recommendations: recommendationData },
          refinementPrompt: promptText
        })
      });

      const data = await res.json();

      if (res.ok) {
        set({
          recommendationData: data,
          refinementHistory: [
            ...newChat,
            { sender: 'ai', text: `Updated options based on "${promptText}": ${data.aiReasoning}`, timestamp: new Date() }
          ],
          isRefining: false
        });
      } else {
        throw new Error(data.error || 'Failed to refine recommendations.');
      }
    } catch (err) {
      set({
        refinementHistory: [
          ...newChat,
          { sender: 'ai', text: `Sorry, couldn't refine results: ${err.message}`, timestamp: new Date() }
        ],
        isRefining: false
      });
    }
  }
}));
