import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import CustomDropdown from '../../components/ui/dropdown/CustomDropdown';
import ProductCard from '../../components/ui/cards/ProductCard';
import Search from '../../components/ui/search/Search';
import useFetch from '../../hooks/useFetch';
import api from '../../api/client';
import { SlidersHorizontal, X } from 'lucide-react';

const PRODUCTS_URL = import.meta.env.VITE_API_PRODUCTS_URL;

const SORT_OPTIONS = [
  { label: 'Sort by: Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Rating: High to Low', value: 'rating_desc' },
  { label: 'Newest First', value: 'newest' },
];

const SORT_MAP = {
  price_asc: { sortBy: 'price', order: 'asc' },
  price_desc: { sortBy: 'price', order: 'desc' },
  rating_desc: { sortBy: 'ratingsAverage', order: 'desc' },
  newest: { sortBy: 'createdAt', order: 'desc' },
  featured: { sortBy: 'ratingsAverage', order: 'desc' },
};

export default function Products() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('featured');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Fetch categories via useFetch
  const { data: categories } = useFetch(import.meta.env.VITE_API_CATEGORIES_URL, null, {
    fallback: [],
    transform: (res) => res.data || [],
  });

  // Map API product to card format
  const mapProducts = useCallback((data) => {
    if (!Array.isArray(data)) return [];
    return data.map(p => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: categories.find(c => c.id === p.categoryId)?.name || 'Unknown',
      price: `$${p.price?.toLocaleString()}`,
      rating: p.ratingsAverage || 0,
      sold: p.stock || 0,
      shortDes: p.description?.substring(0, 100) + '...',
      img: p.images?.[0] || null,
    }));
  }, [categories]);

  // Fetch products — unified backend endpoint with all filters
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const sort = SORT_MAP[sortOption] || SORT_MAP.featured;
        const params = { page, size: 6, ...sort };

        // Gửi tất cả filter params lên backend xử lý
        if (searchQuery.trim()) params.keyword = searchQuery;
        if (selectedCategory) params.categoryId = selectedCategory;

        const res = await api.get(PRODUCTS_URL, params);
        setProducts(mapProducts(res.data.content || res.data));
        setTotalPages(res.data.totalPages || 1);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchQuery, selectedCategory, sortOption, page, mapProducts]);

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    setPage(0);
    setSearchParams(catId ? { category: catId } : {});
  };

  const activeCategoryName = useMemo(
    () => categories.find(c => c.id === selectedCategory)?.name,
    [categories, selectedCategory]
  );

  return (
    <div className="pt-[100px] pb-20 min-h-screen relative z-10 max-w-[1320px] mx-auto px-6">
      <h1 className="text-3xl text-white mb-2" style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)' }}>
        {activeCategoryName ? (
          <>Category: <span className="bg-[linear-gradient(135deg,#ffffff,#b3ffff,#ffffff)] text-transparent bg-clip-text" style={{ filter: 'drop-shadow(0px 4px 20px rgba(0,0,0,0.9))' }}>{activeCategoryName}</span></>
        ) : searchQuery ? (
          <>Results for: <span className="bg-[linear-gradient(135deg,#ffffff,#b3ffff,#ffffff)] text-transparent bg-clip-text" style={{ filter: 'drop-shadow(0px 4px 20px rgba(0,0,0,0.9))' }}>"{searchQuery}"</span></>
        ) : (
          <>All <span className="bg-[linear-gradient(135deg,#ffffff,#b3ffff,#ffffff)] text-transparent bg-clip-text" style={{ filter: 'drop-shadow(0px 4px 20px rgba(0,0,0,0.9))' }}>Products</span></>
        )}
      </h1>
      <p className="text-white/90 mb-8" style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)' }}>Browse our advanced catalog from across the galaxy.</p>
      
      {/* Search, Filters & Sorting */}
      <div className="flex flex-col lg:flex-row gap-4 mb-8 relative z-30 w-full items-center">
        <div className="flex-1 w-full">
          <Search placeholder="Search for spacecraft, robots, or components..." onSearch={(q) => { setSearchQuery(q); setPage(0); }} />
        </div>
        <div className="flex gap-4 w-full lg:w-auto">
          <div className="flex-1 lg:w-[220px]">
            <CustomDropdown label="Sort Options" options={SORT_OPTIONS} selectedValue={sortOption} onSelect={setSortOption} />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 rounded-full px-8 py-3 border transition-all font-medium cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.5)] shrink-0 ${showFilters ? 'bg-[#00e5ff] text-black border-[#00e5ff]' : 'bg-[#1b1b1b] hover:bg-[#00e5ff] text-white hover:text-black border-white/10 hover:border-[#00e5ff]'}`}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
      </div>

      {/* Category Filter Panel */}
      {showFilters && (
        <div className="mb-8 p-6 bg-[#131314] border border-white/10 rounded-2xl animate-[fadeInUp_0.3s_ease-out]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Categories</h3>
            {selectedCategory && (
              <button onClick={() => handleCategorySelect('')} className="text-[#00e5ff] text-sm hover:underline flex items-center gap-1 cursor-pointer">
                <X size={14} /> Clear filter
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => handleCategorySelect('')} className={`px-4 py-2 rounded-full text-sm border transition-all cursor-pointer ${!selectedCategory ? 'bg-[#00e5ff] text-black border-[#00e5ff]' : 'bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff] hover:text-[#00e5ff]'}`}>All</button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => handleCategorySelect(cat.id)} className={`px-4 py-2 rounded-full text-sm border transition-all cursor-pointer ${selectedCategory === cat.id ? 'bg-[#00e5ff] text-black border-[#00e5ff]' : 'bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff] hover:text-[#00e5ff]'}`}>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Products Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-white/60 text-lg">No products found.</p>
          <button onClick={() => { setSearchQuery(''); handleCategorySelect(''); }} className="mt-4 text-[#00e5ff] hover:underline cursor-pointer">Clear all filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p, i) => (
              <div key={p.id} style={{ animationDelay: `${i * 0.1}s` }} className="animate-[fadeInUp_0.6s_ease-out_backwards] h-full">
                <ProductCard product={p} onSelect={(product) => navigate(`/product/${product.slug || product.id}`)} />
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i} onClick={() => setPage(i)} className={`w-10 h-10 rounded-full border text-sm font-medium transition-all cursor-pointer ${page === i ? 'bg-[#00e5ff] text-black border-[#00e5ff]' : 'bg-white/5 text-white/80 border-white/10 hover:border-[#00e5ff]'}`}>{i + 1}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
