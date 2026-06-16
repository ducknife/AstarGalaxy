import React, { useState, useEffect } from 'react';
import { Ticket } from 'lucide-react';
import VoucherCard from '../../../components/ui/cards/VoucherCard';
import voucherApi from '../../../api/voucherApi';
import { useNavigate } from 'react-router-dom';

export default function Vouchers() {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    voucherApi.getMyVouchers()
      .then(res => setVouchers(res.data || []))
      .catch(() => setVouchers([]))
      .finally(() => setLoading(false));
  }, []);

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
    <div>
      <h2 className="text-2xl font-semibold text-white mb-6 border-b border-white/10 pb-4 flex justify-between items-center">
        My Vouchers
        <button onClick={() => navigate('/vouchers')} className="text-sm text-[#00e5ff] hover:underline">
          Get more vouchers →
        </button>
      </h2>
      
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : vouchers.length === 0 ? (
        <div className="flex flex-col gap-4 text-center py-20 text-white/90 items-center">
          <Ticket size={48} className="text-white/20" />
          <p>You have no vouchers yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {vouchers.map((v, i) => {
            const voucher = v.voucher || v;
            const status = v.userVoucher?.status || v.status;
            const mapped = mapVoucher(voucher);
            return (
              <div key={v.userVoucher?.id || voucher.id || i} className="flex flex-col gap-2">
                <VoucherCard
                  index={i}
                  voucher={{
                    ...mapped,
                    actionText: status === 'USED' ? 'Used' : 'Use',
                  }}
                  onAction={status !== 'USED' ? () => navigate('/products') : undefined}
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
    </div>
  );
}

