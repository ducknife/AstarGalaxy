import React, { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Package, Star, Globe, Phone, Mail } from 'lucide-react';
import ProductCard from '../../components/ui/cards/ProductCard';
import useFetch from '../../hooks/useFetch';
import api from '../../api/client';

const SUPPLIERS_URL = import.meta.env.VITE_API_SUPPLIERS_URL;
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

export default function BrandDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Fetch brand info
  const { data: brand, loading: brandLoading } = useFetch(
    id ? `${SUPPLIERS_URL}/${id}` : null,
    null,
    { transform: (res) => res.data || res }
  );

  // Fetch products by supplier
  const fetchProducts = useCallback(async () => {
    if (!id) return;
    setProductsLoading(true);
    try {
      const res = await api.get(PRODUCTS_URL, { supplierId: id, page, size: 6 });
      const pageData = res.data;
      setProducts((pageData.content || pageData || []).map(mapProduct));
      setTotalPages(pageData.totalPages || 1);
      setTotalElements(pageData.totalElements || 0);
    } catch {
      setProducts([]);
    } finally {
      setProductsLoading(false);
    }
  }, [id, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleProductClick = (product) => {
    navigate(`/product/${product.slug || product.id}`);
  };

  if (brandLoading) {
    return (
      <div className="pt-[100px] pb-20 min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="pt-[100px] pb-20 min-h-screen flex flex-col items-center justify-center gap-4">
        <Building2 size={64} className="text-white/20" />
        <p className="text-white/60 text-xl">Brand not found.</p>
        <button onClick={() => navigate('/brands')} className="text-[#00e5ff] hover:underline cursor-pointer">
          Back to Brands
        </button>
      </div>
    );
  }

  return (
    <div className="pt-[100px] pb-20 min-h-screen relative z-10 max-w-[1320px] mx-auto px-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/brands')}
        className="flex items-center gap-2 text-white/70 hover:text-[#00e5ff] transition-colors mb-8 cursor-pointer"
      >
        <ArrowLeft size={16} /> Back to Brands
      </button>

      {/* Brand Hero */}
      <div className="bg-[#131314] border border-white/10 rounded-3xl p-8 mb-10 relative overflow-hidden">
        {/* Decorative glow */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#00e5ff]/5 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row gap-8 items-start">
          {/* Logo */}
          <div className="w-28 h-28 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center shrink-0">
            <Building2 size={48} className="text-[#00e5ff]" />
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <h1 className="text-3xl text-white">{brand.name}</h1>
              {brand.status && (
                <span className={`text-xs px-3 py-1 rounded-full border ${
                  brand.status === 'ACTIVE'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-red-500/10 text-red-400 border-red-500/30'
                }`}>
                  {brand.status}
                </span>
              )}
            </div>

            {brand.description && (
              <p className="text-white/70 text-base leading-relaxed mb-5 max-w-2xl">{brand.description}</p>
            )}

            <div className="flex flex-wrap gap-6 text-sm text-white/60">
              {brand.email && (
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-[#00e5ff]" />
                  <span>{brand.email}</span>
                </div>
              )}
              {brand.phone && (
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-[#00e5ff]" />
                  <span>{brand.phone}</span>
                </div>
              )}
              {brand.website && (
                <div className="flex items-center gap-2">
                  <Globe size={14} className="text-[#00e5ff]" />
                  <a href={brand.website} target="_blank" rel="noopener noreferrer"
                    className="hover:text-[#00e5ff] transition-colors">
                    {brand.website}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-6 lg:flex-col lg:items-end shrink-0">
            <div className="text-center lg:text-right">
              <div className="text-2xl text-[#00e5ff]">{totalElements}</div>
              <div className="text-white/50 text-xs mt-1 flex items-center gap-1 lg:justify-end">
                <Package size={12} /> Products
              </div>
            </div>
            {brand.ratingsAverage > 0 && (
              <div className="text-center lg:text-right">
                <div className="flex items-center gap-1 justify-center lg:justify-end">
                  <Star size={16} className="text-[#00e5ff] fill-[#00e5ff]" />
                  <span className="text-2xl text-[#00e5ff]">{brand.ratingsAverage?.toFixed(1)}</span>
                </div>
                <div className="text-white/50 text-xs mt-1">Avg Rating</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl text-white">
            Products by{' '}
            <span className="bg-[linear-gradient(135deg,#ffffff,#b3ffff,#ffffff)] text-transparent bg-clip-text">
              {brand.name}
            </span>
          </h2>
          {totalElements > 0 && (
            <span className="text-white/50 text-sm">{totalElements} products</span>
          )}
        </div>

        {productsLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-10 h-10 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-[#131314] border border-white/5 rounded-2xl">
            <Package size={48} className="text-white/20 mx-auto mb-4" />
            <p className="text-white/60 text-lg">No products found from this supplier.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p, i) => (
                <div
                  key={p.id}
                  style={{ animationDelay: `${i * 0.08}s` }}
                  className="animate-[fadeInUp_0.5s_ease-out_backwards] h-full"
                >
                  <ProductCard product={p} onSelect={handleProductClick} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="px-4 py-2 rounded-full border text-sm font-medium transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff] hover:text-[#00e5ff]"
                >
                  ←
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i)}
                    className={`w-10 h-10 rounded-full border text-sm transition-all cursor-pointer ${
                      page === i
                        ? 'bg-[#00e5ff] text-black border-[#00e5ff]'
                        : 'bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff]'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                  disabled={page === totalPages - 1}
                  className="px-4 py-2 rounded-full border text-sm font-medium transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff] hover:text-[#00e5ff]"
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
