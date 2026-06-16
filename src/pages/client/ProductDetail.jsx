import React, { useState, useEffect, useCallback } from 'react';
import { ShoppingCart, Heart, Star, Shield, ArrowLeft, Rocket, Building2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/useAuth';
import { useWishlist } from '../../contexts/WishlistContext';
import { useCart } from '../../contexts/CartContext';
import api from '../../api/client';
import useFetch from '../../hooks/useFetch';
import ProductCard from '../../components/ui/cards/ProductCard';

const PRODUCTS_URL = import.meta.env.VITE_API_PRODUCTS_URL;

const mapProduct = (p) => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  category: p.categoryId,
  price: `$${p.price?.toLocaleString()}`,
  rating: p.ratingsAverage || 0,
  sold: p.stock || 0,
  shortDes: p.description?.substring(0, 100) + '...',
  img: p.images?.[0] || null,
});

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const [activeTab, setActiveTab] = useState('description');
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Review form states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Related products states
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [relatedPage, setRelatedPage] = useState(0);
  const [relatedTotalPages, setRelatedTotalPages] = useState(0);

  // Fetch product by slug or id
  const isSlug = isNaN(Number(id));
  const endpoint = id ? (isSlug ? `${PRODUCTS_URL}/slug/${id}` : `${PRODUCTS_URL}/${id}`) : null;
  const { data: product, loading: productLoading } = useFetch(endpoint, null, {
    transform: (res) => res.data || res,
  });

  // Fetch reviews
  const { data: reviews } = useFetch(
    product?.id ? `/api/reviews` : null,
    product?.id ? { productId: product.id, page: 0, size: 20 } : null,
    {
      fallback: [],
      transform: (res) => {
        const content = res.data?.content || res.data || [];
        return Array.isArray(content) ? content : [];
      },
      deps: [product?.id],
    }
  );

  // Fetch related products (same supplier OR same category)
  const fetchRelated = useCallback(async () => {
    if (!product) return;
    setRelatedLoading(true);
    try {
      // Try same supplier first, fallback to same category
      const supplierId = product.supplierId;
      const categoryId = product.categoryId;
      let res;

      if (supplierId) {
        res = await api.get(PRODUCTS_URL, { supplierId, page: relatedPage, size: 6 });
      } else if (categoryId) {
        res = await api.get(`${PRODUCTS_URL}/category/${categoryId}`, { page: relatedPage, size: 6 });
      }

      if (res) {
        const pageData = res.data;
        // Exclude current product
        const all = (pageData.content || pageData || []).filter(p => p.id !== product.id);
        setRelatedProducts(all.map(mapProduct));
        setRelatedTotalPages(pageData.totalPages || 1);
      }
    } catch {
      // If supplier filter fails, fallback to category
      if (product.categoryId) {
        try {
          const res2 = await api.get(`${PRODUCTS_URL}/category/${product.categoryId}`, { page: relatedPage, size: 6 });
          const pageData = res2.data;
          const all = (pageData.content || pageData || []).filter(p => p.id !== product.id);
          setRelatedProducts(all.map(mapProduct));
          setRelatedTotalPages(pageData.totalPages || 1);
        } catch {
          setRelatedProducts([]);
        }
      } else {
        setRelatedProducts([]);
      }
    } finally {
      setRelatedLoading(false);
    }
  }, [product, relatedPage]);

  useEffect(() => {
    fetchRelated();
  }, [fetchRelated]);

  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMsg, setCartMsg] = useState('');

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    if (!product?.id) return;
    setAddingToCart(true);
    setCartMsg('');
    const ok = await addToCart(product.id, quantity);
    setAddingToCart(false);
    setCartMsg(ok ? `Added ${quantity} item(s) to cart!` : 'Failed to add to cart.');
    setTimeout(() => setCartMsg(''), 3000);
  };

  const handleWishlist = async () => {
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    await toggleWishlist(product.id);
  };

  const isWishlisted = wishlistIds?.includes(product?.id) || false;

  const handlePostReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    setIsSubmittingReview(true);
    try {
      await api.post('/api/reviews', {
        productId: product.id,
        rating: reviewRating,
        comment: reviewText,
      });
      setReviewSuccess('Review posted successfully!');
      setReviewText('');
      setReviewRating(5);
    } catch (err) {
      setReviewError(err.message || 'Failed to post review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : (product?.ratingsAverage || 0);

  const ratingCounts = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));

  // Loading state
  if (productLoading) {
    return (
      <div className="pt-[100px] pb-20 min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Not found
  if (!product) {
    return (
      <div className="pt-[100px] pb-20 min-h-screen flex flex-col items-center justify-center gap-4">
        <Rocket size={64} className="text-white/20" />
        <p className="text-white/60 text-xl">Product not found.</p>
        <button onClick={() => navigate('/products')} className="text-[#00e5ff] hover:underline cursor-pointer">
          Back to Products
        </button>
      </div>
    );
  }

  const images = product.images?.length > 0 ? product.images : [null, null, null, null];

  return (
    <div className="pt-[100px] pb-20 min-h-screen relative z-10 max-w-[1320px] mx-auto px-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/70 hover:text-[#00e5ff] transition-colors mb-6 cursor-pointer">
        <ArrowLeft size={16} /> Back to Catalog
      </button>

      {/* Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
        {/* Images */}
        <div className="flex flex-col gap-4">
          <div className="w-full aspect-square bg-black/40 border border-white/10 rounded-2xl flex items-center justify-center overflow-hidden">
            {images[selectedImage] ? (
              <img src={images[selectedImage]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <Rocket size={120} className="text-white/20" />
            )}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.slice(0, 4).map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`aspect-square rounded-xl flex items-center justify-center border cursor-pointer transition-all overflow-hidden ${
                    i === selectedImage ? 'border-[#00e5ff] bg-[#00e5ff]/10' : 'border-white/10 bg-black/40 hover:border-white/30'
                  }`}
                >
                  {img ? (
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Rocket size={32} className="text-white/20" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="text-[#00e5ff] uppercase tracking-widest text-sm font-semibold mb-2">
            {product.categoryId || 'Product'}
          </div>
          <h1 className="text-4xl font-semibold text-white mb-4">{product.name}</h1>

          <div className="flex items-center gap-6 mb-6 pb-6 border-b border-white/10">
            <div className="flex items-center gap-1">
              <Star size={16} className="text-[#00e5ff] fill-[#00e5ff]" />
              <span className="text-white font-semibold">{avgRating}</span>
              <span className="text-white/60 text-sm ml-1">({reviews.length} reviews)</span>
            </div>
            <div className="w-px h-4 bg-white/20" />
            <div className="text-white/60 text-sm">{product.stock?.toLocaleString()} In Stock</div>
            {product.supplierId && (
              <>
                <div className="w-px h-4 bg-white/20" />
                <button
                  onClick={() => navigate(`/brands/${product.supplierId}`)}
                  className="flex items-center gap-1.5 text-[#00e5ff] text-sm hover:underline cursor-pointer transition-colors"
                >
                  <Building2 size={14} /> View Supplier
                </button>
              </>
            )}
          </div>

          <div className="text-5xl font-semibold bg-[linear-gradient(135deg,#00e5ff,#00bfa5)] text-transparent bg-clip-text mb-6">
            ${product.price?.toLocaleString()}
          </div>

          <p className="text-white/70 text-lg leading-relaxed mb-8">
            {product.description?.substring(0, 200)}
            {product.description?.length > 200 ? '...' : ''}
          </p>

          {/* Actions */}
          <div className="flex gap-4 mb-8">
            <div className="flex items-center bg-[#1b1b1b] border border-white/10 rounded-xl overflow-hidden">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="w-12 h-12 flex items-center justify-center text-white/70 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
              >
                −
              </button>
              <div className="w-12 h-12 flex items-center justify-center text-white font-semibold border-x border-white/10">
                {quantity}
              </div>
              <button
                onClick={() => setQuantity(q => q + 1)}
                className="w-12 h-12 flex items-center justify-center text-white/70 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
              >
                +
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={addingToCart}
              className="flex-1 bg-[#00e5ff] text-black font-semibold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,229,255,0.4)] cursor-pointer disabled:opacity-60"
            >
              <ShoppingCart size={20} /> {addingToCart ? 'Adding...' : 'Add to Cart'}
            </button>
            <button 
              onClick={handleWishlist}
              className={`w-12 h-12 border rounded-xl flex items-center justify-center transition-all duration-300 cursor-pointer ${
                isWishlisted 
                  ? 'bg-[#ff4d4f]/10 border-[#ff4d4f]/50 text-[#ff4d4f]' 
                  : 'bg-[#1b1b1b] border-white/10 text-white/70 hover:text-[#ff4d4f] hover:border-[#ff4d4f]/50'
              }`}
            >
              <Heart size={20} className={isWishlisted ? 'fill-current' : ''} />
            </button>
          </div>

          {cartMsg && (
            <p className={`text-sm mb-4 ${cartMsg.startsWith('Failed') ? 'text-red-400' : 'text-[#00e5ff]'}`}>{cartMsg}</p>
          )}

          {/* Guarantees */}
          <div className="bg-[#1b1b1b]/50 border border-white/5 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-3 text-white/70 text-sm">
              <Shield size={18} className="text-[#00e5ff]" /> 100% Authentic Galactic Tech Guarantee
            </div>
            <div className="flex items-center gap-3 text-white/70 text-sm">
              <div className="w-[18px] h-[18px] flex items-center justify-center rounded-full bg-[#00e5ff] text-black text-[10px] font-semibold">✓</div>
              Free Shipping across the Milky Way
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 mb-8">
        {['description', 'specs', 'reviews'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-8 py-4 font-semibold text-lg transition-colors relative capitalize cursor-pointer ${
              activeTab === tab ? 'text-[#00e5ff]' : 'text-white/70 hover:text-white'
            }`}
          >
            {tab === 'reviews' ? `Reviews (${reviews.length})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
            {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#00e5ff]" />}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-[#1b1b1b]/60 backdrop-blur-md border border-white/5 rounded-2xl p-8 min-h-[300px] mb-16">
        {activeTab === 'description' && (
          <div className="text-white/80 leading-relaxed max-w-4xl text-lg">
            {product.description || 'No description available.'}
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="max-w-3xl">
            {product.attributes && Object.keys(product.attributes).length > 0 ? (
              Object.entries(product.attributes).map(([key, value], i) => (
                <div key={i} className="flex border-b border-white/5 last:border-0">
                  <div className="w-1/3 py-4 text-white/60 capitalize">{key}</div>
                  <div className="w-2/3 py-4 text-white font-medium">{String(value)}</div>
                </div>
              ))
            ) : (
              <p className="text-white/40">No specifications available.</p>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="max-w-4xl">
            {reviews.length > 0 && (
              <div className="flex items-center gap-8 mb-10 bg-[#131314] p-6 rounded-xl border border-white/10">
                <div className="text-center">
                  <div className="text-5xl font-semibold text-[#00e5ff] mb-2">{avgRating}</div>
                  <div className="flex gap-1 justify-center mb-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} className={i < Math.round(avgRating) ? 'text-[#00e5ff] fill-[#00e5ff]' : 'text-white/20'} />
                    ))}
                  </div>
                  <div className="text-white/50 text-sm">{reviews.length} Ratings</div>
                </div>
                <div className="flex-1">
                  {ratingCounts.map(({ star, count }) => (
                    <div key={star} className="flex items-center gap-3 mb-1">
                      <div className="flex items-center gap-1 w-12 text-sm text-white/60">{star} <Star size={12} className="fill-current" /></div>
                      <div className="flex-1 h-2 bg-black rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#00e5ff] transition-all"
                          style={{ width: reviews.length > 0 ? `${(count / reviews.length) * 100}%` : '0%' }}
                        />
                      </div>
                      <span className="text-white/40 text-xs w-6 text-right">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-6 mb-10">
              {reviews.map((review, i) => (
                <div key={review.id || i} className="border-b border-white/10 pb-6 last:border-0">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-10 h-10 rounded-full bg-[linear-gradient(135deg,#00e5ff,#00bfa5)] flex items-center justify-center text-black font-semibold">
                      {(review.userName || review.userId || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-white font-semibold text-sm">{review.userName || 'User'}</div>
                      <div className="flex gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={12} className={i < review.rating ? 'text-[#00e5ff] fill-[#00e5ff]' : 'text-white/20'} />
                        ))}
                      </div>
                    </div>
                    <div className="ml-auto text-white/40 text-sm">
                      {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ''}
                    </div>
                  </div>
                  <p className="text-white/70">{review.comment || review.text}</p>
                </div>
              ))}
              {reviews.length === 0 && (
                <p className="text-white/40 text-center py-8">No reviews yet. Be the first!</p>
              )}
            </div>

            {/* Write Review Form */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <h3 className="text-2xl font-semibold text-white mb-6">Write a Review</h3>
              {user ? (
                <form onSubmit={handlePostReview} className="bg-[#131314] p-6 rounded-xl border border-white/10 flex flex-col gap-4">
                  {reviewError && <div className="text-red-400 text-sm bg-red-400/10 p-3 rounded-lg">{reviewError}</div>}
                  {reviewSuccess && <div className="text-[#00e5ff] text-sm bg-[#00e5ff]/10 p-3 rounded-lg">{reviewSuccess}</div>}
                  <div>
                    <label className="block text-white/80 mb-2 font-medium">Your Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button key={star} type="button" onClick={() => setReviewRating(star)}
                          className="focus:outline-none transition-transform hover:scale-110 cursor-pointer">
                          <Star size={24} className={star <= reviewRating ? 'text-[#00e5ff] fill-[#00e5ff]' : 'text-white/20'} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-white/80 mb-2 font-medium">Your Review</label>
                    <textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      rows={4}
                      placeholder="Share your experience..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-white/30 focus:outline-none focus:border-[#00e5ff]/50 transition-colors resize-none"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="self-start px-8 py-3 bg-[linear-gradient(135deg,#00e5ff,#00bfa5)] text-black font-semibold rounded-xl hover:-translate-y-1 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmittingReview ? 'Posting...' : 'Post Review'}
                  </button>
                </form>
              ) : (
                <div className="bg-[#131314] p-6 rounded-xl border border-white/10 text-center">
                  <p className="text-white/60 mb-4">You must be logged in to post a review.</p>
                  <button
                    onClick={() => navigate('/login', { state: { from: location.pathname } })}
                    className="px-6 py-2 bg-[#00e5ff]/10 text-[#00e5ff] border border-[#00e5ff]/30 rounded-lg hover:bg-[#00e5ff]/20 transition-colors font-medium cursor-pointer"
                  >
                    Login / Register
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Related Products */}
      <div>
        <h2 className="text-2xl font-semibold text-white mb-6">
          Related{' '}
          <span className="bg-[linear-gradient(135deg,#ffffff,#b3ffff,#ffffff)] text-transparent bg-clip-text">
            Products
          </span>
        </h2>

        {relatedLoading ? (
          <div className="flex justify-center items-center py-16">
            <div className="w-10 h-10 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : relatedProducts.length === 0 ? (
          <p className="text-white/40 text-center py-12">No related products found.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((p, i) => (
                <div key={p.id} style={{ animationDelay: `${i * 0.08}s` }} className="animate-[fadeInUp_0.5s_ease-out_backwards] h-full">
                  <ProductCard
                    product={p}
                    onSelect={(product) => {
                      navigate(`/product/${product.slug || product.id}`);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              ))}
            </div>

            {relatedTotalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => setRelatedPage(p => Math.max(0, p - 1))}
                  disabled={relatedPage === 0}
                  className="px-4 py-2 rounded-full border text-sm font-medium transition-all cursor-pointer disabled:opacity-30 bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff] hover:text-[#00e5ff]"
                >
                  ←
                </button>
                {Array.from({ length: relatedTotalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setRelatedPage(i)}
                    className={`w-10 h-10 rounded-full border text-sm font-medium transition-all cursor-pointer ${
                      relatedPage === i
                        ? 'bg-[#00e5ff] text-black border-[#00e5ff]'
                        : 'bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff]'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setRelatedPage(p => Math.min(relatedTotalPages - 1, p + 1))}
                  disabled={relatedPage === relatedTotalPages - 1}
                  className="px-4 py-2 rounded-full border text-sm font-medium transition-all cursor-pointer disabled:opacity-30 bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff] hover:text-[#00e5ff]"
                >
                  →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
