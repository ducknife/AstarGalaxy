import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import api from '../../../api/client';
import { useNavigate } from 'react-router-dom';

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/api/reviews/me')
      .then(res => setReviews(res.data || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-6 border-b border-white/10 pb-4">My Reviews</h2>
      
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col gap-4 text-center py-20 text-white/90 items-center">
          <Star size={48} className="text-white/20" />
          <p>You haven't reviewed any products yet</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {reviews.map((r, i) => (
            <div key={r.id || i} className="bg-[#1b1b1b]/50 border border-white/5 rounded-xl p-6 relative group">
              <div className="flex items-center justify-between mb-4">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} size={16} className={idx < r.rating ? 'text-[#00e5ff] fill-[#00e5ff]' : 'text-white/20'} />
                  ))}
                </div>
                {r.productId && (
                  <button 
                    onClick={() => navigate(`/product/${r.productId}`)}
                    className="text-sm text-[#00e5ff] hover:underline cursor-pointer"
                  >
                    View Product
                  </button>
                )}
              </div>
              <p className="text-white/80">{r.comment}</p>
              
              <button 
                onClick={async () => {
                  if (confirm('Are you sure you want to delete this review?')) {
                    await api.delete(`/api/reviews/${r.id}`);
                    setReviews(prev => prev.filter(item => item.id !== r.id));
                  }
                }}
                className="absolute top-4 right-4 text-white/40 hover:text-red-400 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                title="Delete review"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

