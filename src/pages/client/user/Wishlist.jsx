import React, { useState, useEffect } from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import api from '../../../api/client';
import { useNavigate } from 'react-router-dom';
import { useWishlist } from '../../../contexts/WishlistContext';
import { useCart } from '../../../contexts/CartContext';

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  useEffect(() => {
    api.get('/api/wishlist')
      .then(res => setProducts(res.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (id) => {
    await toggleWishlist(id);
    setProducts(prev => prev.filter(p => p.id !== id));
  };
  
  const handleAddToCart = async (id) => {
     await addToCart(id);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-6 border-b border-white/10 pb-4">My Wishlist</h2>
      
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col gap-4 text-center py-20 text-white/90 items-center">
          <Heart size={48} className="text-white/20" />
          <p>Your wishlist is currently empty</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {products.map(p => (
            <div key={p.id} className="flex flex-col md:flex-row bg-[#1b1b1b] border border-white/10 rounded-2xl overflow-hidden group">
              <div className="w-full md:w-48 h-48 relative shrink-0">
                 <img src={p.images?.[0] || 'https://via.placeholder.com/200'} alt={p.name} className="w-full h-full object-cover" />
                 <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 text-xs">
                    <Star size={12} className="text-[#00e5ff] fill-current" />
                    <span className="text-white font-medium">{p.ratingsAverage || 0}/5</span>
                 </div>
              </div>
              
              <div className="flex-1 p-5 flex flex-col justify-between">
                 <div>
                    <p className="text-[#00e5ff] text-xs font-mono mb-1">{p.id.toUpperCase()}</p>
                    <h3 className="text-xl font-semibold text-white mb-2">{p.name}</h3>
                    <p className="text-white/60 text-sm line-clamp-2 mb-4">{p.description}</p>
                 </div>
                 
                 <div className="flex items-end justify-between mt-auto">
                    <div>
                       <p className="text-2xl font-semibold text-[#00e5ff]">${p.price?.toLocaleString()}</p>
                       <p className="text-xs text-white/40">{p.stock || 0} in stock</p>
                    </div>
                    
                    <div className="flex gap-2">
                       <button onClick={() => handleAddToCart(p.id)} className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
                          <ShoppingCart size={16} />
                       </button>
                       <button onClick={() => handleRemove(p.id)} className="w-10 h-10 rounded-full border border-[#ff4d4f] bg-[#ff4d4f]/10 flex items-center justify-center text-[#ff4d4f] hover:bg-[#ff4d4f]/20 transition-all cursor-pointer">
                          <Heart size={16} className="fill-current" />
                       </button>
                       <button onClick={() => navigate(`/product/${p.slug || p.id}`)} className="px-4 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer text-sm">
                          Detail
                       </button>
                       <button onClick={() => navigate('/checkout', { state: { items: [{ productId: p.id, name: p.name, price: p.price || 0, quantity: 1 }] } })} className="px-6 h-10 rounded-full bg-white text-black font-semibold hover:bg-white/90 transition-all cursor-pointer text-sm">
                          Buy Now
                       </button>
                    </div>
                 </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

