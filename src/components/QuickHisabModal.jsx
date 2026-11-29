import React, { useEffect, useRef } from 'react';
import { X, IndianRupee, Package, Users } from 'lucide-react';
import { formatINR } from '../utils/voiceParser';

export default function QuickHisabModal({
  isOpen,
  onClose,
  customers,
  stockItems,
  totalPending,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="quick-hisab-title"
      className="w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-xs"
    >
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h2 id="quick-hisab-title" className="text-base font-extrabold text-slate-900">
            Aaj Ka Quick Hisab
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Hisab"
            className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 my-4">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
            <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
              <IndianRupee className="w-3.5 h-3.5" aria-hidden="true" />
              Total Udhaar
            </div>
            <p className="text-xl font-extrabold text-emerald-950 mt-1 tabular-nums">
              ₹{formatINR(totalPending)}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
            <div className="flex items-center gap-1.5 text-amber-700 text-xs font-semibold">
              <Package className="w-3.5 h-3.5" aria-hidden="true" />
              Low Stock
            </div>
            <p className="text-xl font-extrabold text-amber-950 mt-1 tabular-nums">
              {stockItems.length} Items
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            Grahak Baaki List
          </h3>
          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/70">
            {customers.map((cust) => (
              <li
                key={cust.id}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs"
              >
                <span className="font-semibold text-slate-800">{cust.name}</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  ₹{formatINR(cust.balance)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          Theek Hai
        </button>
      </div>
    </dialog>
  );
}
