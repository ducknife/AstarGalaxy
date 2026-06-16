import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, Check } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import FowardButton from '../../components/ui/buttons/FowardButton';
import { useAuth } from '../../contexts/useAuth';
import api from '../../api/client';
import { useCart } from '../../contexts/CartContext';

export default function Cart() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useAuth();
  const { fetchCart: updateGlobalCartCount } = useCart();
  
  const [cartItems, setCartItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { state: { from: location.pathname } });
    } else if (user) {
      fetchCartData();
    }
  }, [user, loading, navigate, location]);

  const fetchCartData = async () => {
    try {
      const res = await api.get('/api/cart');
      const items = res.data?.items || [];
      setCartItems(items);
      setSelectedItems(new Set(items.map(item => item.productId)));
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity <= 0) return;
    
    setCartItems(prev => prev.map(item => item.productId === productId ? { ...item, quantity: newQuantity } : item));
    
    try {
      await api.put(`/api/cart/${productId}?quantity=${newQuantity}`);
      updateGlobalCartCount();
    } catch (err) {
      fetchCartData();
    }
  };

  const handleRemove = async (productId) => {
    setCartItems(prev => prev.filter(item => item.productId !== productId));
    setSelectedItems(prev => {
      const next = new Set(prev);
      next.delete(productId);
      return next;
    });
    
    try {
      await api.delete(`/api/cart/${productId}`);
      updateGlobalCartCount();
    } catch (err) {
      fetchCartData();
    }
  };

  const toggleSelectAll = () => {
    if (selectedItems.size === cartItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(cartItems.map(item => item.productId)));
    }
  };

  const toggleSelect = (productId) => {
    setSelectedItems(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  if (loading || pageLoading) {
    return (
      <div className="pt-[100px] pb-20 min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const selectedTotal = cartItems.reduce((acc, item) => {
    if (selectedItems.has(item.productId)) {
      return acc + ((item.product?.price || 0) * item.quantity);
    }
    return acc;
  }, 0);

  return (
    <div className="pt-[100px] pb-20 min-h-screen relative z-10 max-w-[1320px] mx-auto px-6">
      <h1 className="text-3xl font-semibold text-white mb-8 border-b border-white/10 pb-4" style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)' }}>
        Shopping <span className="text-[#00e5ff]" style={{ filter: 'drop-shadow(0px 4px 20px rgba(0,229,255,0.5))' }}>Cart</span>
      </h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {cartItems.length === 0 ? (
             <div className="bg-[#1b1b1b]/60 backdrop-blur-[20px] border border-white/5 rounded-2xl p-6">
                <div className="flex flex-col gap-4 text-center py-20 text-white/90 items-center">
                  <ShoppingCart size={48} className="text-white/20" />
                  <p>Your cart is currently empty</p>
                  <FowardButton onClick={() => navigate('/products')} className="mt-4 text-sm !shadow-none hover:!shadow-none">Continue Shopping</FowardButton>
                </div>
             </div>
          ) : (
             <div className="flex flex-col gap-4">
                <div className="flex items-center bg-[#1b1b1b]/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-3 sticky top-[72px] z-20">
                  <div className="flex items-center gap-3 w-1/2">
                    <div 
                      onClick={toggleSelectAll}
                      className={`w-5 h-5 rounded-full flex items-center justify-center cursor-pointer border transition-all duration-200 shrink-0 ${
                        cartItems.length > 0 && selectedItems.size === cartItems.length
                          ? 'bg-[#00e5ff] border-[#00e5ff]' 
                          : 'bg-transparent border-white/20 hover:border-[#00e5ff]/50'
                      }`}
                    >
                      {cartItems.length > 0 && selectedItems.size === cartItems.length && (
                        <Check size={14} className="text-black stroke-[3]" />
                      )}
                    </div>
                    <span className="text-white/80 font-medium">Select All ({cartItems.length} items)</span>
                  </div>
                  <div className="hidden md:flex w-1/2 justify-between text-white/60 text-sm">
                    <span className="w-1/4 text-center">Unit Price</span>
                    <span className="w-1/4 text-center">Quantity</span>
                    <span className="w-1/4 text-center">Total</span>
                    <span className="w-1/4 text-center">Actions</span>
                  </div>
                </div>

                {cartItems.map((item) => (
                  <div key={item.productId} className="flex flex-col md:flex-row items-start md:items-center bg-[#1b1b1b]/60 border border-white/5 rounded-2xl p-4 gap-4 transition-all hover:bg-[#1b1b1b]/80">
                    <div className="flex items-center gap-4 w-full md:w-1/2">
                      <div 
                        onClick={() => toggleSelect(item.productId)}
                        className={`w-5 h-5 rounded-full flex items-center justify-center cursor-pointer border transition-all duration-200 shrink-0 ${
                          selectedItems.has(item.productId)
                            ? 'bg-[#00e5ff] border-[#00e5ff]' 
                            : 'bg-transparent border-white/20 hover:border-[#00e5ff]/50'
                        }`}
                      >
                        {selectedItems.has(item.productId) && (
                          <Check size={14} className="text-black stroke-[3]" />
                        )}
                      </div>
                      <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-black/50 border border-white/10">
                        <img src={item.product?.images?.[0] || 'https://via.placeholder.com/80'} alt={item.product?.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-xs text-[#00e5ff] mb-1 font-mono">{item.product?.supplierId || 'Official Store'}</span>
                        <h3 className="text-white font-medium truncate" title={item.product?.name}>{item.product?.name}</h3>
                        <span className="text-white/50 text-xs mt-1 md:hidden">${item.product?.price?.toLocaleString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between w-full md:w-1/2 mt-4 md:mt-0">
                      <div className="hidden md:block w-1/4 text-center text-white/80 font-medium">
                        ${item.product?.price?.toLocaleString()}
                      </div>
                      
                      <div className="w-auto md:w-1/4 flex justify-center">
                        <div className="flex items-center border border-white/20 rounded-lg overflow-hidden bg-black/20">
                          <button 
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity, -1)}
                            className="w-8 h-8 flex items-center justify-center text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                            disabled={item.quantity <= 1}
                          >
                            <Minus size={14} />
                          </button>
                          <div className="w-10 h-8 flex items-center justify-center text-white text-sm font-medium border-x border-white/20">
                            {item.quantity}
                          </div>
                          <button 
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity, 1)}
                            className="w-8 h-8 flex items-center justify-center text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="w-auto md:w-1/4 text-center text-[#00e5ff] font-semibold">
                        ${((item.product?.price || 0) * item.quantity).toLocaleString()}
                      </div>
                      
                      <div className="w-auto md:w-1/4 flex justify-end md:justify-center">
                        <button 
                          onClick={() => handleRemove(item.productId)}
                          className="w-8 h-8 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
             </div>
          )}
        </div>
        
        <div className="h-fit sticky top-[96px]">
          <div className="bg-[#1b1b1b]/60 backdrop-blur-[20px] border border-white/5 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              Order Summary
              <span className="text-sm font-normal text-white/50 bg-white/5 px-2 py-0.5 rounded-full">{selectedItems.size} selected</span>
            </h2>
            <div className="flex justify-between text-white/70 mb-4 text-sm">
              <span>Subtotal</span>
              <span>${selectedTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-white/70 mb-4 text-sm">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
            <div className="border-t border-white/10 my-4"></div>
            <div className="flex justify-between text-white font-semibold text-xl mb-6">
              <span>Total</span>
              <span className="text-[#00e5ff]">${selectedTotal.toLocaleString()}</span>
            </div>
            <FowardButton
              onClick={() => {
                const items = cartItems
                  .filter((i) => selectedItems.has(i.productId))
                  .map((i) => ({
                    productId: i.productId,
                    name: i.product?.name,
                    price: i.product?.price || 0,
                    quantity: i.quantity,
                  }));
                navigate('/checkout', { state: { items } });
              }}
              className={`w-full py-3 !shadow-none ${selectedItems.size === 0 ? 'opacity-50 cursor-not-allowed hover:!shadow-none pointer-events-none' : ''}`}
            >
              Checkout Now
            </FowardButton>
          </div>
        </div>
      </div>
    </div>
  );
}
