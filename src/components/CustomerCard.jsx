import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  MessageCircle,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
} from 'lucide-react';
import { formatINR } from '../utils/voiceParser';

export default function CustomerCard({
  customer,
  isExpanded,
  isHighlighted,
  onToggleExpand,
  onSendWhatsApp,
}) {
  return (
    <article
      className={`rounded-2xl border transition-all duration-300 ${
        isHighlighted
          ? 'animate-highlight-flash border-emerald-500 ring-2 ring-emerald-400/50 shadow-md'
          : 'border-slate-200 bg-white shadow-sm'
      }`}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleExpand(customer.id)}
            aria-expanded={isExpanded}
            className="flex-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded-lg"
          >
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">{customer.name}</h3>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
              <span>{customer.phone}</span>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" aria-hidden="true" />
                {customer.lastUpdated}
              </span>
            </p>
          </button>

          <div className="text-right shrink-0">
            <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Baaki Udhaar
            </span>
            <span
              className={`text-lg font-extrabold tabular-nums ${
                customer.balance > 0 ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              ₹{formatINR(customer.balance)}
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleExpand(customer.id)}
            className="text-xs font-semibold text-slate-600 hover:text-emerald-700 py-1 px-2 -ml-2 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            {isExpanded
              ? 'Hisab Chhupayein'
              : `Hisab Dekhein (${customer.transactions.length})`}
          </button>

          <button
            type="button"
            onClick={() => onSendWhatsApp(customer)}
            aria-label={`Send WhatsApp payment reminder to ${customer.name}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 text-emerald-800 border border-emerald-200 px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            WhatsApp Reminder
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3 rounded-b-2xl">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Itemized Khata History
          </p>
          {customer.transactions.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">Koi transaction nahi hai.</p>
          ) : (
            <ul className="space-y-2.5">
              {customer.transactions.map((tx) => {
                const isCredit = tx.type === 'CREDIT';
                return (
                  <li
                    key={tx.id}
                    className="flex items-start justify-between gap-2 bg-white rounded-xl p-2.5 border border-slate-200/80"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <span
                        className={`mt-0.5 p-1 rounded-lg shrink-0 ${
                          isCredit
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ArrowDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 break-words">
                          {tx.items && tx.items.length > 0
                            ? tx.items.join(', ')
                            : tx.note}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {tx.timestamp}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold tabular-nums shrink-0 ${
                        isCredit ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {isCredit ? '+' : '-'}₹{formatINR(tx.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}
