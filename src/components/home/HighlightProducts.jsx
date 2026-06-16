import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../ui/cards/ProductCard';
import useFetch from '../../hooks/useFetch';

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

export default function HighlightProducts() {
    const navigate = useNavigate();
    const { data: products, loading } = useFetch(`${import.meta.env.VITE_API_PRODUCTS_URL}/featured`, null, {
        fallback: [],
        transform: (res) => (res.data || []).map(mapProduct),
    });

    return (
        <section className="py-[100px] relative z-[1]" id="products-section">
            <div className="max-w-[1320px] mx-auto px-6 relative z-[1]">
                <div className="text-center mb-[60px]">
                    <h2 className="text-[clamp(1.8rem,3.5vw,2.5rem)] tracking-[-0.02em] mb-3 text-white" style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)' }}>Featured <span className="bg-[linear-gradient(135deg,#ffffff,#b3ffff,#ffffff)] text-transparent bg-clip-text" style={{ filter: 'drop-shadow(0px 4px 20px rgba(0,0,0,0.9))' }}>Products</span></h2>
                    <p className="text-white text-[1rem] font-light" style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)' }}>Cutting-edge technology, designed from the future</p>
                </div>
                
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="w-10 h-10 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : products.length === 0 ? (
                    <p className="text-center text-white/60">No featured products available.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map((p, i) => (
                            <div key={p.id} style={{ animationDelay: `${(i + 1) * 0.1}s` }} className="animate-[fadeInUp_0.6s_ease-out_backwards] h-full">
                                <ProductCard product={p} onSelect={(product) => navigate(`/product/${product.slug || product.id}`)} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
