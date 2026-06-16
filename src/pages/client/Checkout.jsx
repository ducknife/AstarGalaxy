import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Truck, Check, Package, Ticket, X } from 'lucide-react';
import SubmitButton from '../../components/ui/buttons/SubmitButton';
import { useAuth } from '../../contexts/useAuth';
import { useCart } from '../../contexts/CartContext';
import { orderApi, voucherApi } from '../../api';
import api from '../../api/client';

const computeDiscount = (v, total) => {
  if (!v) return 0;
  let d;
  if (String(v.discountType).toLowerCase() === 'percent') {
    d = (total * (v.discountValue || 0)) / 100;
    if (v.maxDiscountAmount && d > v.maxDiscountAmount) d = v.maxDiscountAmount;
  } else {
    d = v.discountValue || 0;
  }
  if (d > total) d = total;
  return Math.round(d);
};

const shippingOptions = [
  { id: 'standard', name: 'Standard Interstellar', price: 50, time: '3-5 Earth Days' },
  { id: 'warp', name: 'Warp Drive Express', price: 150, time: 'Estimated: 2-3 days' },
  { id: 'quantum', name: 'Quantum Teleportation', price: 500, time: 'Instant Delivery' },
];

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useAuth();
  const { fetchCart } = useCart();
  const [shippingMethod, setShippingMethod] = useState('warp');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);

  const [myVouchers, setMyVouchers] = useState([]);
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null); // { code, discount }
  const [voucherMsg, setVoucherMsg] = useState(null); // { ok, text }

  const items = location.state?.items || [];

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [user, loading, navigate, location]);

  // Nạp voucher đã claim (còn ACTIVE) của user để áp vào đơn
  useEffect(() => {
    if (!user) return;
    voucherApi.getMyVouchers()
      .then((res) => {
        const list = (Array.isArray(res.data) ? res.data : [])
          .filter((d) => (d.userVoucher?.status || d.status) === 'ACTIVE' && d.voucher);
        setMyVouchers(list);
      })
      .catch(() => setMyVouchers([]));
  }, [user]);

  if (loading || !user) {
    return (
      <div className="pt-[100px] pb-20 min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const currentShipping = shippingOptions.find((opt) => opt.id === shippingMethod);
  const subtotal = items.reduce((acc, i) => acc + (i.price || 0) * (i.quantity || 1), 0);
  const shippingFee = currentShipping?.price || 0;
  const orderTotal = subtotal + shippingFee;          // tổng trước giảm
  const discount = appliedVoucher?.discount || 0;
  const total = Math.max(0, orderTotal - discount);   // tổng sau giảm

  const applyVoucher = (codeRaw) => {
    setVoucherMsg(null);
    const code = (codeRaw || voucherCode).trim().toUpperCase();
    if (!code) return;
    const detail = myVouchers.find((d) => (d.voucher?.code || '').toUpperCase() === code);
    if (!detail) {
      setVoucherMsg({ ok: false, text: 'You have not claimed this voucher (get it in Vouchers Hub).' });
      return;
    }
    const v = detail.voucher;
    if (v.minOrderValue && orderTotal < v.minOrderValue) {
      setVoucherMsg({ ok: false, text: `Order must reach $${v.minOrderValue.toLocaleString()} to use this voucher.` });
      return;
    }
    const d = computeDiscount(v, orderTotal);
    setAppliedVoucher({ code: v.code, discount: d });
    setVoucherCode(v.code);
    setVoucherMsg({ ok: true, text: `Applied ${v.code}: -$${d.toLocaleString()}` });
  };

  const removeVoucher = () => {
    setAppliedVoucher(null);
    setVoucherCode('');
    setVoucherMsg(null);
  };

  const defaultAddress = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
  const addressText = defaultAddress
    ? [defaultAddress.street, defaultAddress.ward, defaultAddress.district, defaultAddress.city]
        .filter(Boolean).join(', ')
    : 'No address — please add one in your profile';

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      setError('Your cart selection is empty.');
      return;
    }
    setPlacing(true);
    setError(null);
    try {
      // Tạo đơn với tổng GỐC; voucher sẽ được áp ở bước sau để backend tính & lưu lại số đã giảm
      const res = await orderApi.create({
        items,
        totalAmount: orderTotal,
        shippingInfo: { address: addressText, carrier: currentShipping?.name, status: 'PENDING' },
      });
      const orderId = res.data?.id;

      // Đặt đơn xong (trạng thái CREATED = "To Ship") -> gỡ các món đã đặt khỏi giỏ hàng
      await Promise.all(
        items.map((i) => api.delete(`/api/cart/${i.productId}`).catch(() => {}))
      );
      fetchCart();

      let payAmount = orderTotal;
      if (appliedVoucher && orderId) {
        try {
          const ap = await voucherApi.apply(appliedVoucher.code, orderId);
          payAmount = ap.data?.finalAmount ?? (orderTotal - appliedVoucher.discount);
        } catch (_) {
          payAmount = orderTotal - appliedVoucher.discount;
        }
      }
      navigate('/payment', { state: { orderId, amount: payAmount } });
    } catch (err) {
      setError('Failed to place order. Please try again.');
      setPlacing(false);
    }
  };

  return (
    <div className="pt-[100px] pb-20 min-h-screen relative z-10 max-w-[1320px] mx-auto px-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-white/90 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Back</span>
      </button>

      <h1 className="text-3xl text-white mb-8 border-b border-white/10 pb-4">Order Confirmation</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Product Info */}
          <div className="bg-[#1b1b1b]/60 backdrop-blur-[20px] border border-white/5 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Products ({items.length})</h2>
            {items.length === 0 ? (
              <div className="flex flex-col gap-3 items-center py-10 text-white/50">
                <Package size={40} className="text-white/20" />
                <p>No items selected.</p>
                <button onClick={() => navigate('/cart')} className="text-[#00e5ff] text-sm hover:underline">Back to cart</button>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-center">
                    <div className="w-16 h-16 bg-black/40 rounded-xl border border-white/10 shrink-0" />
                    <div className="flex-1">
                      <div className="font-medium text-white">{item.name}</div>
                      <div className="text-sm text-white/60">Qty: {item.quantity}</div>
                    </div>
                    <div className="text-[#00e5ff] font-semibold">
                      ${((item.price || 0) * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Shipping Address */}
          <div className="bg-[#1b1b1b]/60 backdrop-blur-[20px] border border-white/5 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Shipping Address</h2>
            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
              <div className="font-semibold text-white mb-1">{user.fullName || user.username}</div>
              <div className="text-white/90 text-sm mb-1">{user.phoneNumber || '—'}</div>
              <div className="text-white/90 text-sm">{addressText}</div>
            </div>
            <button onClick={() => navigate('/user/profile')} className="text-[#00e5ff] text-sm font-semibold mt-3 hover:underline">
              Change Address
            </button>
          </div>

          {/* Shipping Method */}
          <div className="bg-[#1b1b1b]/60 backdrop-blur-[20px] border border-white/5 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Shipping Method</h2>
            <div className="space-y-3">
              {shippingOptions.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                    shippingMethod === option.id ? 'bg-[#00e5ff]/10 border-[#00e5ff]' : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                >
                  <input
                    type="radio" name="shipping" value={option.id}
                    checked={shippingMethod === option.id}
                    onChange={(e) => setShippingMethod(e.target.value)}
                    className="hidden"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                    shippingMethod === option.id ? 'bg-[#00e5ff] border-[#00e5ff]' : 'border-white/40'
                  }`}>
                    <Check size={12} strokeWidth={4} className={`text-black transition-transform ${shippingMethod === option.id ? 'scale-100' : 'scale-0'}`} />
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-medium flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Truck size={16} className={shippingMethod === option.id ? 'text-[#00e5ff]' : 'text-white/50'} />
                        {option.name}
                      </div>
                      <span className="text-[#00e5ff] font-semibold">${option.price}.00</span>
                    </div>
                    <div className="text-white/70 text-sm mt-1">{option.time}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <div className="bg-[#1b1b1b]/60 backdrop-blur-[20px] border border-white/5 rounded-2xl p-6 h-fit">
            <h2 className="text-xl font-semibold text-white mb-6">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-white/90">
                <span>Subtotal</span>
                <span>${subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-white/90">
                <span>Shipping Fee</span>
                <span>${shippingFee.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Voucher ({appliedVoucher.code})</span>
                  <span>-${discount.toLocaleString()}</span>
                </div>
              )}
            </div>

            {/* Voucher */}
            <div className="mt-5 pt-5 border-t border-white/10">
              <label className="flex items-center gap-2 text-white/80 text-sm font-medium mb-2">
                <Ticket size={16} className="text-[#00e5ff]" /> Voucher
              </label>
              {appliedVoucher ? (
                <div className="flex items-center justify-between bg-[#00e5ff]/10 border border-[#00e5ff]/30 rounded-lg px-3 py-2">
                  <span className="text-[#00e5ff] text-sm font-semibold tracking-wide">{appliedVoucher.code}</span>
                  <button onClick={removeVoucher} className="text-white/50 hover:text-white" title="Remove">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      placeholder="Enter voucher code"
                      className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-sm uppercase tracking-wide focus:outline-none focus:border-[#00e5ff] transition-colors"
                    />
                    <button
                      onClick={() => applyVoucher()}
                      className="px-4 py-2 bg-[#00e5ff]/10 text-[#00e5ff] border border-[#00e5ff]/30 rounded-lg text-sm font-semibold hover:bg-[#00e5ff]/20 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {myVouchers.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {myVouchers.map((d) => (
                        <button
                          key={d.userVoucher?.id || d.voucher.id}
                          onClick={() => applyVoucher(d.voucher.code)}
                          className="text-xs px-2.5 py-1 rounded-full border border-white/15 text-white/70 hover:border-[#00e5ff] hover:text-[#00e5ff] transition-colors"
                          title={d.voucher.minOrderValue ? `Min $${d.voucher.minOrderValue.toLocaleString()}` : 'No minimum'}
                        >
                          {d.voucher.code}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
              {voucherMsg && (
                <p className={`text-xs mt-2 ${voucherMsg.ok ? 'text-emerald-400' : 'text-red-400'}`}>{voucherMsg.text}</p>
              )}
            </div>

            <div className="border-t border-white/10 my-4"></div>

            <div className="flex justify-between text-white font-semibold text-lg mb-6">
              <span>Total Amount</span>
              <span className="text-[#00e5ff] text-2xl">${total.toLocaleString()}</span>
            </div>

            {error && <p className="text-red-300 text-sm mb-4">{error}</p>}

            <SubmitButton
              onClick={handlePlaceOrder}
              disabled={placing || items.length === 0}
              className="w-full py-4 text-lg bg-[#00e5ff] text-black hover:bg-[#00bfa5] border-none !shadow-none hover:!shadow-none"
            >
              {placing ? 'Placing Order...' : 'Place Order'}
            </SubmitButton>
          </div>
        </div>
      </div>
    </div>
  );
}
