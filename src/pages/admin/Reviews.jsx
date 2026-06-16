import React from 'react';
import { Star, Trash2, Loader2, MessageSquare } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { useMutation } from '../../hooks/useMutation';

export default function Reviews() {
  const { data: reviews, loading, refetch } = useFetch('/api/reviews', null, { fallback: [] });
  const { mutate: del } = useMutation('delete');

  const list = Array.isArray(reviews) ? reviews : [];

  const handleDelete = async (id) => {
    try { await del(`/api/reviews/${id}`); refetch(); } catch (_) { /* ignore */ }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl text-white mb-6">Reviews & Feedback</h1>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-white/40" size={32} /></div>
      ) : list.length === 0 ? (
        <div className="flex flex-col gap-4 text-center py-20 text-white/50 items-center">
          <MessageSquare size={48} className="text-white/20" />
          <p>No reviews yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((review) => (
            <div key={review.id} className="bg-[#131314] rounded-2xl border border-white/5 p-6 transition-all hover:border-white/10">
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#00e5ff] to-[#00bfa5] flex items-center justify-center font-semibold text-black">
                      {(review.userName || review.userId || '?').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">{review.userName || 'User'}</h3>
                      <p className="text-xs text-white/50">on product <span className="text-[#00e5ff]">{review.productId?.slice(-8) || '—'}</span></p>
                    </div>
                  </div>

                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={16} className={star <= Math.round(review.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'} />
                    ))}
                  </div>

                  <p className="text-white/80 leading-relaxed">"{review.comment}"</p>
                </div>

                <div className="flex md:flex-col items-center justify-end gap-2 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6 shrink-0 min-w-[150px]">
                  <button
                    onClick={() => handleDelete(review.id)}
                    className="w-full py-2 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 rounded-lg flex items-center justify-center gap-2 font-semibold text-sm transition-colors"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
