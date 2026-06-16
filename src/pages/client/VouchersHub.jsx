import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, Lock, Sparkles, LogIn } from 'lucide-react';
import VoucherCard from '../../components/ui/cards/VoucherCard';
import { useAuth } from '../../contexts/useAuth';
import voucherApi from '../../api/voucherApi';

export default function VouchersHub() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('public');
  const [publicVouchers, setPublicVouchers] = useState([]);
  const [myVouchers, setMyVouchers] = useState([]);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [loadingMy, setLoadingMy] = useState(false);
  const [claimingId, setClaimingId] = useState(null);
  const [claimMsg, setClaimMsg] = useState({});

  // Fetch public/available vouchers
  useEffect(() => {
    setLoadingPublic(true);
    voucherApi.getAvailable()
      .then(res => setPublicVouchers(res.data || []))
      .catch(() => setPublicVouchers([]))
      .finally(() => setLoadingPublic(false));
  }, []);

  // Fetch user's vouchers when user is logged in
  useEffect(() => {
    if (user) {
      setLoadingMy(true);
      voucherApi.getMyVouchers()
        .then(res => setMyVouchers(res.data || []))
        .catch(() => setMyVouchers([]))
        .finally(() => setLoadingMy(false));
    }
  }, [user]);

  const displayedPublicVouchers = publicVouchers.filter(pv => {
    if (!user) return true;
    return !myVouchers.some(mv => mv.voucher?.id === pv.id || mv.userVoucher?.voucherId === pv.id);
  });

  const handleClaim = async (voucherId) => {
    if (!user) {
      navigate('/login', { state: { from: '/vouchers' } });
      return;
    }
    setClaimingId(voucherId);
    setClaimMsg({});
    try {
      await voucherApi.claim(voucherId);
      setClaimMsg({ [voucherId]: { type: 'success', text: 'Voucher claimed!' } });
      // Refresh my vouchers
      const res = await voucherApi.getMyVouchers();
      setMyVouchers(res.data || []);
    } catch (err) {
      setClaimMsg({ [voucherId]: { type: 'error', text: err.message || 'Already claimed or unavailable.' } });
    } finally {
      setClaimingId(null);
    }
  };

  const mapVoucher = (v) => ({
    id: v.id,
    discount: String(v.discountType).toLowerCase() === 'percent'
      ? `${v.discountValue}% OFF`
      : `$${(v.discountValue || 0).toLocaleString()} OFF`,
    title: v.code || 'Galactic Voucher',
    minSpend: v.minOrderValue ? `Min. spend $${v.minOrderValue.toLocaleString()}` : 'No minimum spend',
    code: v.code,
    endDate: v.endDate,
  });

  return (
    <div className="pt-[100px] pb-20 min-h-screen relative z-10 max-w-[1320px] mx-auto px-6">
      {/* Hero Banner */}
      <div className="bg-[#021818]/60 backdrop-blur-[20px] border border-[#003d3d] rounded-[2rem] py-12 px-8 mb-10 text-center flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[#00e5ff]/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-[#00bfa5]/5 rounded-full blur-[60px] pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-3xl text-white mb-3">
            Voucher <span className="text-[#b3ffff]">Hub</span>
          </h1>
          <p className="text-white/70 text-[0.9rem]">
            Grab the best deals across the galaxy
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 bg-[#131314] border border-white/10 rounded-2xl p-2 w-fit">
        <button
          onClick={() => setActiveTab('public')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm transition-all cursor-pointer ${
            activeTab === 'public'
              ? 'bg-[#00e5ff] text-black'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <Ticket size={16} /> Public Vouchers
        </button>
        <button
          onClick={() => {
            if (!user) {
              navigate('/login', { state: { from: '/vouchers' } });
              return;
            }
            setActiveTab('mine');
          }}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm transition-all cursor-pointer ${
            activeTab === 'mine'
              ? 'bg-[#00e5ff] text-black'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          {user ? <Ticket size={16} /> : <Lock size={16} />}
          My Vouchers
          {!user && <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full">Login required</span>}
        </button>
      </div>

      {/* Public Vouchers Tab */}
      {activeTab === 'public' && (
        <>
          {loadingPublic ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-10 h-10 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : displayedPublicVouchers.length === 0 ? (
            <div className="text-center py-20">
              <Ticket size={48} className="text-white/20 mx-auto mb-4" />
              <p className="text-white/60 text-lg">No public vouchers available right now.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedPublicVouchers.map((v, i) => {
                const mapped = mapVoucher(v);
                return (
                  <div key={v.id} style={{ animationDelay: `${i * 0.08}s` }} className="animate-[fadeInUp_0.5s_ease-out_backwards] flex flex-col gap-2">
                    <VoucherCard
                      index={i}
                      voucher={{
                        ...mapped,
                        actionText: claimingId === v.id ? 'Claiming...' : 'Claim',
                      }}
                      onAction={() => handleClaim(v.id)}
                    />
                    {claimMsg[v.id] && (
                      <p className={`text-sm text-center ${claimMsg[v.id].type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {claimMsg[v.id].text}
                      </p>
                    )}
                    {v.endDate && (
                      <p className="text-white/40 text-xs text-center">
                        Expires: {new Date(v.endDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* My Vouchers Tab */}
      {activeTab === 'mine' && user && (
        <>
          {loadingMy ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-10 h-10 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : myVouchers.length === 0 ? (
            <div className="text-center py-20">
              <Ticket size={48} className="text-white/20 mx-auto mb-4" />
              <p className="text-white/60 text-lg mb-3">You have no vouchers yet.</p>
              <button
                onClick={() => setActiveTab('public')}
                className="text-[#00e5ff] hover:underline cursor-pointer text-sm"
              >
                Claim some from Public Vouchers →
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myVouchers.map((v, i) => {
                const voucher = v.voucher || v;
                const status = v.userVoucher?.status || v.status;
                const mapped = mapVoucher(voucher);
                return (
                  <div key={v.userVoucher?.id || voucher.id || i} style={{ animationDelay: `${i * 0.08}s` }} className="animate-[fadeInUp_0.5s_ease-out_backwards] flex flex-col gap-2">
                    <VoucherCard
                      index={i}
                      voucher={{
                        ...mapped,
                        actionText: status === 'USED' ? 'Used' : 'Use',
                      }}
                      onAction={() => {
                        if (status !== 'USED') {
                          navigate('/products');
                        }
                      }}
                    />
                    <div className="flex items-center justify-between px-2">
                      {status && (
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${
                          status === 'ACTIVE' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                          : status === 'USED' ? 'text-white/30 border-white/10 bg-white/5'
                          : 'text-orange-400 border-orange-500/30 bg-orange-500/10'
                        }`}>
                          {status}
                        </span>
                      )}
                      {voucher.endDate && (
                        <p className="text-white/40 text-xs">
                          Expires: {new Date(voucher.endDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Login prompt if not logged in and somehow on mine tab */}
      {activeTab === 'mine' && !user && (
        <div className="text-center py-20 bg-[#131314] border border-white/10 rounded-2xl">
          <LogIn size={48} className="text-white/20 mx-auto mb-4" />
          <p className="text-white/60 text-lg mb-6">Please login to see your personal vouchers.</p>
          <button
            onClick={() => navigate('/login', { state: { from: '/vouchers' } })}
            className="px-8 py-3 bg-[#00e5ff] text-black rounded-xl hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            Login / Register
          </button>
        </div>
      )}
    </div>
  );
}
