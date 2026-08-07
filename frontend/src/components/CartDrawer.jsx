import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck, CreditCard, Smartphone, Building2, Banknote, Check } from 'lucide-react';

export const CartDrawer = () => {
  const {
    cart,
    isCartOpen,
    toggleCartDrawer,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    selectedPaymentMethod,
    setPaymentMethod
  } = useAppStore();

  if (!isCartOpen) return null;

  const totalItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.priceNumeric * item.quantity), 0);
  const deliveryFee = subtotal > 0 ? 35 : 0;
  const gstTax = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + deliveryFee + gstTax;

  const paymentOptions = [
    { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)', icon: Smartphone, badge: 'Fastest' },
    { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, badge: 'Visa / Mastercard / RuPay' },
    { id: 'netbanking', label: 'Net Banking', icon: Building2, badge: 'All Indian Banks' },
    { id: 'cod', label: 'Cash on Delivery', icon: Banknote, badge: 'Pay at doorstep' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-olive-950/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-[#FAF8F4] border-l border-biscuit-300 flex flex-col h-full shadow-2xl relative">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-biscuit-300 flex items-center justify-between bg-biscuit-100/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl olive-btn flex items-center justify-center shadow-md">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-serif font-extrabold text-lg text-olive-950">Your CraveX Cart</h3>
              <p className="text-xs text-olive-700 font-medium">
                {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} • {cart[0]?.placeName || 'Restaurant'}
              </p>
            </div>
          </div>
          <button
            onClick={toggleCartDrawer}
            className="p-2 rounded-xl text-olive-700 hover:text-olive-950 hover:bg-biscuit-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Cart Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-olive-700">
              <ShoppingBag className="w-16 h-16 text-biscuit-400 mb-3" />
              <h4 className="font-serif font-bold text-olive-950 text-base">Your cart is empty</h4>
              <p className="text-xs text-olive-700 mt-1 max-w-xs leading-relaxed">
                Explore recommended dishes and add items to build your craving order.
              </p>
            </div>
          ) : (
            <>
              {/* Item List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-olive-800 uppercase tracking-wider">
                  Ordered Items
                </h4>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-3.5 rounded-2xl border border-biscuit-300 flex items-center justify-between gap-3 shadow-sm"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-olive-950 text-sm truncate">{item.dishName}</h4>
                      <p className="text-xs text-olive-700 truncate">{item.placeName}</p>
                      <span className="text-sm font-extrabold text-olive-900 mt-0.5 block">
                        ₹{item.priceNumeric * item.quantity}
                      </span>
                    </div>

                    {/* Unit Quantity Controls */}
                    <div className="flex items-center gap-1.5 bg-biscuit-100 border border-biscuit-300 rounded-xl p-1 shrink-0">
                      <button
                        onClick={() => updateCartQuantity(item.id, -1)}
                        className="w-7 h-7 rounded-lg bg-white hover:bg-biscuit-200 text-olive-900 flex items-center justify-center transition-colors shadow-xs"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <span className="w-5 text-center text-xs font-extrabold text-olive-950">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => updateCartQuantity(item.id, 1)}
                        className="w-7 h-7 rounded-lg olive-btn text-white flex items-center justify-center transition-colors shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 rounded-lg text-olive-400 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-olive-800 uppercase tracking-wider">
                  Select Payment Method
                </h4>
                <div className="space-y-2">
                  {paymentOptions.map((opt) => {
                    const Icon = opt.icon;
                    const isSelected = selectedPaymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-olive-100 border-olive-600 ring-1 ring-olive-600/30'
                            : 'bg-white border-biscuit-300 hover:border-olive-400'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${isSelected ? 'bg-olive-700 text-white' : 'bg-biscuit-100 text-olive-700'}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-olive-950">{opt.label}</h5>
                            <span className="text-[10px] text-olive-700">{opt.badge}</span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-olive-700 text-white flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bill Breakdown & Checkout Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-biscuit-300 bg-biscuit-100/80 space-y-3">
            <div className="space-y-1.5 text-xs text-olive-800 font-medium">
              <div className="flex justify-between">
                <span>Item Subtotal</span>
                <span className="font-bold text-olive-950">₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="font-bold text-olive-950">₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between">
                <span>Govt Taxes & GST (5%)</span>
                <span className="font-bold text-olive-950">₹{gstTax}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-olive-950 pt-2 border-t border-biscuit-300">
                <span>To Pay</span>
                <span className="text-olive-900">₹{grandTotal}</span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              onClick={placeOrder}
              className="w-full olive-btn font-extrabold py-3.5 px-4 rounded-2xl shadow-lg flex items-center justify-between text-sm transition-all"
            >
              <span>Place Order & Pay</span>
              <div className="flex items-center gap-1">
                <span>₹{grandTotal}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-olive-700 font-semibold pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-olive-700" />
              <span>Hygienic Delivery • Instant Order Support</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
