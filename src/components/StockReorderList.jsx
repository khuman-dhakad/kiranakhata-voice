import React from 'react';
import { PackageCheck, AlertTriangle, Clock, Mic } from 'lucide-react';

export default function StockReorderList({ items, highlightedId, onMarkOrdered }) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <PackageCheck
          className="w-10 h-10 text-emerald-600 mx-auto mb-2"
          aria-hidden="true"
        />
        <h3 className="text-sm font-bold text-slate-800">Sab Samaan Stock Mein Hai!</h3>
        <p className="text-xs text-slate-500 mt-1">
          Koi item khatam hone wala ho toh bolein: &ldquo;Tata Namak khatam hone wala hai, list mein daal do&rdquo;
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {items.map((item) => {
        const isHighlighted = item.id === highlightedId;
        return (
          <li
            key={item.id}
            className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-all ${
              isHighlighted
                ? 'animate-highlight-flash border-emerald-500 ring-2 ring-emerald-400/50 shadow-md'
                : 'border-slate-200 bg-white shadow-sm'
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  <AlertTriangle className="w-2.5 h-2.5" aria-hidden="true" />
                  {item.urgency}
                </span>
                {item.source === 'Voice' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    <Mic className="w-2.5 h-2.5" aria-hidden="true" />
                    Voice Added
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                <span>{item.category}</span>
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  {item.addedAt}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => onMarkOrdered(item.id)}
              className="shrink-0 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              Ordered
            </button>
          </li>
        );
      })}
    </ul>
  );
}
