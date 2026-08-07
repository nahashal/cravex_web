import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { X, Clock, Ban, AlertCircle, ShoppingBag } from 'lucide-react';

export const OrderTrackerModal = () => {
  const {
    placedOrders,
    isOrdersOpen,
    toggleOrdersModal,
    cancelOrder
  } = useAppStore();

  const [confirmCancelId, setConfirmCancelId] = useState(null);

  if (!isOrdersOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-olive-950/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl bg-[#FAF8F4] border border-biscuit-300 rounded-3xl flex flex-col max-h-[85vh] shadow-2xl overflow-hidden relative">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-biscuit-300 flex items-center justify-between bg-biscuit-100/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl olive-btn text-white flex items-center justify-center shadow-md">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-extrabold text-lg text-olive-950">Active CraveX Orders</h3>
              <p className="text-xs text-olive-700 font-medium">Track status or manage order cancellations</p>
            </div>
          </div>
          <button
            onClick={toggleOrdersModal}
            className="p-2 rounded-xl text-olive-700 hover:text-olive-950 hover:bg-biscuit-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Orders List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {placedOrders.length === 0 ? (
            <div className="text-center py-12 text-olive-700">
              <ShoppingBag className="w-16 h-16 text-biscuit-400 mx-auto mb-3" />
              <h4 className="font-serif font-bold text-olive-950 text-base">No active orders yet</h4>
              <p className="text-xs text-olive-700 mt-1">
                Your placed food delivery orders will appear here.
              </p>
            </div>
          ) : (
            placedOrders.map((order) => {
              const isCancelled = order.status === 'Cancelled';
              return (
                <div
                  key={order.orderId}
                  className={`biscuit-card p-5 rounded-2xl border transition-all ${
                    isCancelled ? 'border-rose-300 bg-rose-50/40' : 'border-biscuit-300 bg-white'
                  }`}
                >
                  {/* Order Header & Status Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-biscuit-200">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-olive-950 text-base">
                          {order.restaurantName}
                        </span>
                        <span className="text-xs font-mono text-olive-800 bg-biscuit-200 px-2 py-0.5 rounded border border-biscuit-300 font-bold">
                          #{order.orderId}
                        </span>
                      </div>
                      <span className="text-xs text-olive-700 font-medium">Placed at {order.createdAt} • {order.paymentMethod}</span>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-2">
                      {isCancelled ? (
                        <span className="bg-rose-100 text-rose-800 text-xs font-bold px-3 py-1 rounded-full border border-rose-300 flex items-center gap-1">
                          <Ban className="w-3.5 h-3.5 text-rose-700" /> Cancelled
                        </span>
                      ) : (
                        <span className="bg-olive-100 text-olive-900 text-xs font-extrabold px-3 py-1 rounded-full border border-olive-300 flex items-center gap-1.5 animate-pulse">
                          <Clock className="w-3.5 h-3.5 text-olive-700" /> {order.status} ({order.estimatedDeliveryTimeMinutes} mins)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="space-y-2 mb-4">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-olive-800 font-medium">
                        <span>{item.quantity}x {item.dishName}</span>
                        <span className="font-bold text-olive-950">₹{item.priceNumeric * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Pricing Summary & Cancel Action */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-biscuit-200">
                    <div>
                      <span className="text-xs text-olive-700 font-medium block">Total Paid</span>
                      <span className="text-lg font-extrabold text-olive-950">₹{order.grandTotal}</span>
                    </div>

                    {/* Cancel Order Controls */}
                    {!isCancelled && (
                      confirmCancelId === order.orderId ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-rose-700 font-bold">Confirm Cancel?</span>
                          <button
                            onClick={() => {
                              cancelOrder(order.orderId);
                              setConfirmCancelId(null);
                            }}
                            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all shadow-sm"
                          >
                            Yes, Cancel Order
                          </button>
                          <button
                            onClick={() => setConfirmCancelId(null)}
                            className="bg-biscuit-200 hover:bg-biscuit-300 text-olive-900 text-xs font-bold px-2.5 py-1.5 rounded-xl"
                          >
                            Keep Order
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmCancelId(order.orderId)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all"
                        >
                          <Ban className="w-3.5 h-3.5 text-rose-600" />
                          <span>Cancel Order</span>
                        </button>
                      )
                    )}
                  </div>

                  {/* Cancelled Notice */}
                  {isCancelled && (
                    <div className="mt-3 bg-rose-50 border border-rose-200 p-2.5 rounded-xl text-xs text-rose-800 flex items-center gap-2 font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>Order cancelled. Full refund of ₹{order.grandTotal} initiated.</span>
                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
};
