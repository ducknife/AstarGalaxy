import React from 'react';
import { Star, Quote } from 'lucide-react';
import useFetch from '../../hooks/useFetch';

const userProfiles = {
  'user-001': { name: 'Commander Shepard', role: 'N7 Special Operative', avatar: 'https://i.pravatar.cc/150?img=11' },
  'user-002': { name: "Dr. Liara T'Soni", role: 'Information Broker', avatar: 'https://i.pravatar.cc/150?img=5' },
  'user-003': { name: 'Garrus Vakarian', role: 'Tactical Officer', avatar: 'https://i.pravatar.cc/150?img=14' },
  'user-004': { name: 'Tali Zorah', role: 'Fleet Admiral', avatar: 'https://i.pravatar.cc/150?img=9' },
  'user-005': { name: 'Dr. Mordin Solus', role: 'Scientist Operative', avatar: 'https://i.pravatar.cc/150?img=7' },
};

const FALLBACK = [
  { id: 1, name: "Commander Shepard", role: "N7 Special Operative", avatar: "https://i.pravatar.cc/150?img=11", rating: 5, text: "The Nebula Cruiser NX-7 exceeded all expectations. The quantum-fold drive is incredibly smooth. Worth every credit." },
  { id: 2, name: "Dr. Liara T'Soni", role: "Information Broker", avatar: "https://i.pravatar.cc/150?img=5", rating: 5, text: "ARIA-7 is phenomenal. She understands context better than most beings. A true game changer for intelligence operations." },
  { id: 3, name: "Garrus Vakarian", role: "Tactical Officer", avatar: "https://i.pravatar.cc/150?img=14", rating: 4, text: "Calibrating the Vortex Interceptor's plasma cannons was a breeze. They pack a serious punch. Highly recommended." }
];

export default function BestFeedBacks() {
  const { data: feedbacks } = useFetch(`${import.meta.env.VITE_API_REVIEWS_URL}/top`, null, {
    fallback: FALLBACK,
    transform: (res) => {
      const mapped = (res.data || []).map((r, i) => {
        const profile = userProfiles[r.userId] || { name: 'Anonymous Commander', role: 'Starfleet Operative', avatar: `https://i.pravatar.cc/150?img=${10 + i}` };
        return { id: r.id, rating: r.rating, text: r.comment, ...profile };
      });
      return mapped.slice(0, 3);
    },
  });

  if (feedbacks.length === 0) return null;

  return (
    <section className="py-[120px] relative z-[1]">
      <div className="max-w-[1320px] mx-auto px-6">
        <div className="text-center mb-16 animate-[fadeInUp_0.8s_ease-out]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] tracking-tight text-white mb-4" style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)' }}>
            Commander <span className="bg-[linear-gradient(135deg,#ffffff,#b3ffff,#ffffff)] text-transparent bg-clip-text" style={{ filter: 'drop-shadow(0px 4px 20px rgba(0,0,0,0.9))' }}>Testimonials</span>
          </h2>
          <p className="text-white/90 text-lg max-w-2xl mx-auto" style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)' }}>
            Don't just take our word for it. Hear from elite operatives and captains who rely on our hardware across the Milky Way.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {feedbacks.map((fb, i) => (
            <div 
              key={fb.id} 
              className="bg-[#131314] backdrop-blur-[20px] border border-white/5 rounded-3xl p-8 hover:border-[#00e5ff]/30 transition-all duration-300 group hover:-translate-y-2 relative overflow-hidden"
              style={{ animationDelay: `${i * 0.2}s` }}
            >
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity text-[#00e5ff]">
                <Quote size={64} />
              </div>
              
              <div className="flex items-center gap-1 mb-6">
                {[...Array(5)].map((_, index) => (
                  <Star key={index} size={16} className={index < fb.rating ? "fill-[#00e5ff] text-[#00e5ff]" : "text-white/20"} />
                ))}
              </div>
              
              <p className="text-white/90 leading-relaxed mb-8 relative z-10">"{fb.text}"</p>
              
              <div className="flex items-center gap-4 mt-auto relative z-10 border-t border-white/10 pt-6">
                <img src={fb.avatar} alt={fb.name} className="w-12 h-12 rounded-full border border-white/20 object-cover" />
                <div>
                  <h4 className="text-white font-semibold">{fb.name}</h4>
                  <div className="text-[#00e5ff] text-sm">{fb.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
