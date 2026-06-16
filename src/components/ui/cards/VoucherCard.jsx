import React from 'react';

export default function VoucherCard({ voucher, index, onAction }) {
  return (
    <div
      className="bg-[#131314] border border-white/10 hover:border-[#00e5ff] rounded-2xl flex overflow-hidden group transition-all duration-300 hover:-translate-y-1 h-full"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Left accent strip */}
      <div className="bg-[#00e5ff] w-28 flex flex-col items-center justify-center relative shrink-0">
        <div className="absolute -left-1.5 top-0 bottom-0 w-3 flex flex-col justify-between py-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="w-3 h-3 rounded-full bg-[#131314]" />
          ))}
        </div>
        <span className="text-black font-semibold tracking-widest -rotate-90 whitespace-nowrap text-xl opacity-90">
          VOUCHER
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 relative flex flex-col justify-center gap-1 min-w-0">
        {voucher.code && (
          <div className="text-[#00e5ff]/60 text-xs font-mono tracking-widest mb-1">{voucher.code}</div>
        )}
        <h3 className="text-[#00e5ff] font-semibold text-2xl leading-tight">{voucher.discount}</h3>
        <div className="text-white font-medium text-[0.95rem]">{voucher.title}</div>
        <p className="text-white/60 text-[0.8rem] mb-3">{voucher.minSpend}</p>

        {onAction && (
          <button
            onClick={onAction}
            className="self-start px-5 py-2 bg-[#00e5ff] text-black text-sm rounded-full hover:bg-[#00c8e0] transition-colors cursor-pointer"
          >
            {voucher.actionText || 'Claim'}
          </button>
        )}
        {!onAction && voucher.actionText && (
          <div className={`self-start px-5 py-2 text-sm font-semibold rounded-lg border ${
            voucher.actionText === 'Used'
              ? 'text-white/30 border-white/10 bg-white/5'
              : 'text-[#00e5ff] border-[#00e5ff]/30 bg-[#00e5ff]/10'
          }`}>
            {voucher.actionText}
          </div>
        )}
      </div>
    </div>
  );
}
