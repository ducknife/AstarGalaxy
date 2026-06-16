import { ShoppingCart, Heart, Star, Rocket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SubmitButton from '../buttons/SubmitButton';
import FowardButton from '../buttons/FowardButton';
import { useAuth } from '../../../contexts/useAuth';
import { useWishlist } from '../../../contexts/WishlistContext';
import { useCart } from '../../../contexts/CartContext';
import api from '../../../api/client';

export default function ProductCard({ product, onSelect }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const isWishlisted = wishlistIds?.includes(product.id) || false;

  const handleAuthAction = (action, e) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    action();
  };

  return (
    <div
      className="group relative border border-white/10 hover:border-aurora-cyan bg-[#131314] rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-[6px] animate-[fadeInUp_0.6s_ease-out_backwards] h-full flex flex-col"
    >
      <div
        className="absolute -inset-[1px] rounded-inherit p-[1px] bg-[linear-gradient(135deg,#00e5ff,#00bfa5,#0097a7,#00e5ff)] opacity-0 group-hover:opacity-60 transition-opacity duration-300 pointer-events-none"
        style={{ WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude', borderRadius: 'inherit' }}
      ></div>
      <div className="w-full aspect-[4/3] overflow-hidden bg-black/50 relative flex items-center justify-center">
        {product.img ? (
          <img src={product.img} alt={product.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <Rocket size={48} className="text-white/20 group-hover:scale-110 transition-transform duration-500" />
        )}
        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1 border border-white/10">
          <Star size={12} className="text-[#00e5ff] fill-[#00e5ff]" />
          <span className="text-white text-[0.8rem] font-semibold">{product.rating}/5</span>
        </div>
      </div>
      <div className="p-5 relative z-10 flex flex-col flex-1">
        <div className="text-[0.7rem] uppercase tracking-[0.1em] text-[#00e5ff] mb-[6px] font-semibold">{product.category}</div>
        <div className="text-[1.1rem] font-semibold mb-1 text-white truncate">{product.name}</div>
        <p className="text-white text-[0.85rem] mb-3 line-clamp-2 leading-relaxed flex-1">{product.shortDes}</p>
        
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
          <div className="text-[1.25rem] font-semibold bg-[linear-gradient(135deg,#00e5ff,#00bfa5,#0097a7,#00e5ff)] text-transparent bg-clip-text">{product.price}</div>
          <div className="text-[0.75rem] text-white">{product.sold.toLocaleString()} sold</div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-2">
            <button 
              className="w-10 h-10 rounded-full bg-white/5 border border-white/10 text-white flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-white/10 hover:border-[#00e5ff] hover:text-[#00e5ff]" 
              title="Add to cart" 
              onClick={(e) => handleAuthAction(async () => { 
                await addToCart(product.id);
                // Optionally show a toast here
              }, e)}
            >
              <ShoppingCart size={16} />
            </button>
            <button 
              className={`w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer transition-all duration-200 ${
                isWishlisted 
                  ? 'bg-[#ff4d4f]/20 border-[#ff4d4f] text-[#ff4d4f]' 
                  : 'bg-white/5 border-white/10 text-white hover:bg-[#ff4d4f]/20 hover:border-[#ff4d4f] hover:text-[#ff4d4f]'
              }`}
              title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"} 
              onClick={(e) => handleAuthAction(async () => {
                await toggleWishlist(product.id);
              }, e)}
            >
              <Heart size={16} className={isWishlisted ? 'fill-current' : ''} />
            </button>
          </div>
          <div className="flex gap-2">
            <SubmitButton onClick={(e) => { e.stopPropagation(); onSelect && onSelect(product); }} className="px-4">Detail</SubmitButton>
            <FowardButton
              onClick={(e) => handleAuthAction(() => {
                const price = typeof product.price === 'number'
                  ? product.price
                  : Number(String(product.price).replace(/[^0-9.]/g, '')) || 0;
                navigate('/checkout', {
                  state: { items: [{ productId: product.id, name: product.name, price, quantity: 1 }] },
                });
              }, e)}
              className="!shadow-none hover:!shadow-none px-4"
            >
              Buy Now
            </FowardButton>
          </div>
        </div>
      </div>
    </div>
  );
}