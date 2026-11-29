import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  Undo2,
  Calculator,
  AlertTriangle,
  Sparkles,
  BookOpen,
  Package,
  MessageCircle,
  X,
  UserCheck,
} from 'lucide-react';
import {
  INITIAL_CUSTOMERS,
  INITIAL_STOCK_ITEMS,
  SIMULATOR_CHIPS,
} from './data/seedData';
import { parseVoiceCommand, formatINR } from './utils/voiceParser';
import {
  isSpeechRecognitionSupported,
  createSpeechRecognizer,
  speakHindi,
  stopSpeaking,
} from './utils/speech';
import CustomerCard from './components/CustomerCard';
import StockReorderList from './components/StockReorderList';
import QuickHisabModal from './components/QuickHisabModal';

const STORAGE_KEYS = {
  customers: 'kiranakhata_customers_v1',
  stock: 'kiranakhata_stock_v1',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [customers, setCustomers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.customers, INITIAL_CUSTOMERS)
  );
  const [stockItems, setStockItems] = useState(() =>
    loadFromStorage(STORAGE_KEYS.stock, INITIAL_STOCK_ITEMS)
  );
  const [activeTab, setActiveTab] = useState('udhaar'); // 'udhaar' | 'stock'
  const [expandedCustomerId, setExpandedCustomerId] = useState('cust-ramesh');
  const [highlightedId, setHighlightedId] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [assistantReply, setAssistantReply] = useState(
    'Namaste! Mic dabayein ya neeche diye gaye command chip par tap karein.'
  );
  const [parsedDebug, setParsedDebug] = useState({
    intent: 'READY',
    confidence: 1.0,
    amount: null,
  });
  const [noiseWarning, setNoiseWarning] = useState(null);
  const [disambiguation, setDisambiguation] = useState(null);
  const [whatsappToast, setWhatsappToast] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const [lastActiveCustomerId, setLastActiveCustomerId] = useState('cust-ramesh');
  const [isHisabOpen, setIsHisabOpen] = useState(false);

  const recognizerRef = useRef(null);
  const highlightTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
    } catch {
      // Ignore storage quota errors
    }
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.stock, JSON.stringify(stockItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [stockItems]);

  const totalPendingUdhaar = useMemo(
    () => customers.reduce((sum, c) => sum + (Number(c.balance) || 0), 0),
    [customers]
  );

  const triggerHighlight = (id) => {
    setHighlightedId(id);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedId(null);
    }, 1800);
  };

  const showWhatsAppToast = (customer) => {
    if (!customer) return;
    setWhatsappToast({
      id: Date.now(),
      customerName: customer.name,
      phone: customer.phone,
      amount: customer.balance,
      message: `Namaste ${customer.name} ji, aapka KiranaKhata par ₹${formatINR(
        customer.balance
      )} udhaar baaki hai. Kripya jaldi jama kar dein. Dhanyawad!`,
    });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setWhatsappToast(null);
    }, 7000);
  };

  const pushUndoSnapshot = (label) => {
    setUndoStack((prev) => [
      ...prev.slice(-9),
      {
        label,
        customers: JSON.parse(JSON.stringify(customers)),
        stockItems: JSON.parse(JSON.stringify(stockItems)),
      },
    ]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) {
      const msg = 'Undo karne ke liye koi pichli entry nahi hai.';
      setAssistantReply(msg);
      speakHindi(msg, { muted: isMuted });
      return;
    }

    const lastSnapshot = undoStack[undoStack.length - 1];
    setCustomers(lastSnapshot.customers);
    setStockItems(lastSnapshot.stockItems);
    setUndoStack((prev) => prev.slice(0, -1));
    setDisambiguation(null);
    setNoiseWarning(null);

    const msg = 'Aakhri entry hata di gayi hai.';
    setAssistantReply(msg);
    setParsedDebug({ intent: 'UNDO_LAST', confidence: 0.99, amount: null });
    speakHindi(msg, { muted: isMuted });
  };

  const applyLedgerMutation = (customer, actionType, amount, items) => {
    pushUndoSnapshot(`${actionType} - ${customer.name}`);

    const nowLabel = 'Just now';
    const isCredit = actionType === 'ADD_CREDIT';
    const nextBalance = isCredit
      ? customer.balance + amount
      : Math.max(0, customer.balance - amount);

    const newTx = {
      id: `tx-${Date.now()}`,
      type: isCredit ? 'CREDIT' : 'PAYMENT',
      amount,
      items: items && items.length > 0 ? items : [isCredit ? 'Kirana Samaan' : 'Cash jama'],
      note: isCredit ? 'Voice udhaar entry' : 'Voice payment jama',
      timestamp: nowLabel,
    };

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customer.id
          ? {
              ...c,
              balance: nextBalance,
              lastUpdated: nowLabel,
              transactions: [newTx, ...c.transactions],
            }
          : c
      )
    );

    setActiveTab('udhaar');
    setExpandedCustomerId(customer.id);
    setLastActiveCustomerId(customer.id);
    triggerHighlight(customer.id);

    const reply = isCredit
      ? `${customer.name} ke khate mein ${formatINR(
          amount
        )} rupaye jod diye hain. Naya total ${formatINR(nextBalance)} rupaye hai.`
      : `${customer.name} ke khate se ${formatINR(
          amount
        )} rupaye jama kar liye hain. Baaki total ${formatINR(nextBalance)} rupaye hai.`;

    setAssistantReply(reply);
    speakHindi(reply, { muted: isMuted });
  };

  const processUtterance = (utterance, confidence = 0.93) => {
    setLiveTranscript(utterance);
    setNoiseWarning(null);
    setDisambiguation(null);

    const lastCustomer =
      customers.find((c) => c.id === lastActiveCustomerId) || customers[0];

    const result = parseVoiceCommand(utterance, {
      confidence,
      customers,
      lastActiveCustomer: lastCustomer,
    });

    setParsedDebug({
      intent: result.intent,
      confidence: Number(result.confidence.toFixed(2)),
      amount: result.amount,
    });

    // Noise Confidence Gate
    if (result.blocked || result.intent === 'LOW_CONFIDENCE') {
      setNoiseWarning(result.reply);
      setAssistantReply(result.reply);
      speakHindi(result.reply, { muted: isMuted });
      return;
    }

    switch (result.intent) {
      case 'UNDO_LAST': {
        handleUndo();
        break;
      }
      case 'ADD_CREDIT': {
        applyLedgerMutation(result.customer, 'ADD_CREDIT', result.amount, result.items);
        break;
      }
      case 'SETTLE_PAYMENT': {
        applyLedgerMutation(
          result.customer,
          'SETTLE_PAYMENT',
          result.amount,
          result.items
        );
        break;
      }
      case 'QUERY_BALANCE': {
        setActiveTab('udhaar');
        setExpandedCustomerId(result.customer.id);
        setLastActiveCustomerId(result.customer.id);
        triggerHighlight(result.customer.id);
        setAssistantReply(result.reply);
        speakHindi(result.reply, { muted: isMuted });
        break;
      }
      case 'SEND_WHATSAPP': {
        const target = result.customer || lastCustomer;
        showWhatsAppToast(target);
        setAssistantReply(result.reply);
        speakHindi(result.reply, { muted: isMuted });
        break;
      }
      case 'ADD_STOCK': {
        pushUndoSnapshot(`ADD_STOCK - ${result.stockItem}`);
        const newStock = {
          id: `stock-${Date.now()}`,
          name: result.stockItem,
          category: 'Kirana Essentials',
          urgency: 'Low Stock',
          addedAt: 'Just now',
          source: 'Voice',
        };
        setStockItems((prev) => [newStock, ...prev]);
        setActiveTab('stock');
        triggerHighlight(newStock.id);
        setAssistantReply(result.reply);
        speakHindi(result.reply, { muted: isMuted });
        break;
      }
      case 'DISAMBIGUATE': {
        setActiveTab('udhaar');
        setDisambiguation({
          candidates: result.candidates,
          pendingAction: result.pendingAction,
        });
        setAssistantReply(result.reply);
        speakHindi(result.reply, { muted: isMuted });
        break;
      }
      default:
        setAssistantReply(result.reply);
    }
  };

  const handleResolveDisambiguation = (chosenCustomer) => {
    if (!disambiguation) return;
    const { pendingAction } = disambiguation;
    setDisambiguation(null);

    if (pendingAction.type === 'QUERY_BALANCE') {
      setExpandedCustomerId(chosenCustomer.id);
      setLastActiveCustomerId(chosenCustomer.id);
      triggerHighlight(chosenCustomer.id);
      const reply = `${chosenCustomer.name} ka total ${formatINR(
        chosenCustomer.balance
      )} rupaye baaki hai. Kya WhatsApp par bill bhejna hai?`;
      setParsedDebug({
        intent: 'QUERY_BALANCE',
        confidence: 0.95,
        amount: chosenCustomer.balance,
      });
      setAssistantReply(reply);
      speakHindi(reply, { muted: isMuted });
      return;
    }

    if (pendingAction.amount) {
      setParsedDebug({
        intent: pendingAction.type,
        confidence: 0.95,
        amount: pendingAction.amount,
      });
      applyLedgerMutation(
        chosenCustomer,
        pendingAction.type,
        pendingAction.amount,
        pendingAction.items
      );
    }
  };

  const handleToggleMic = () => {
    if (isListening && recognizerRef.current) {
      recognizerRef.current.stop();
      setIsListening(false);
      return;
    }

    if (!speechSupported) {
      const fallbackMsg =
        'Browser SpeechRecognition uplabdh nahi hai. Neeche Simulator Chips se test karein.';
      setNoiseWarning(fallbackMsg);
      setAssistantReply(fallbackMsg);
      return;
    }

    stopSpeaking();
    setNoiseWarning(null);

    const recognizer = createSpeechRecognizer({
      lang: 'hi-IN',
      onResult: ({ transcript, isFinal, confidence }) => {
        setLiveTranscript(transcript);
        if (isFinal) {
          setIsListening(false);
          processUtterance(transcript, confidence);
        }
      },
      onError: (err) => {
        setIsListening(false);
        const msg =
          err === 'not-allowed'
            ? 'Microphone permission denied. Kripya mic allow karein ya Simulator Chips use karein.'
            : 'Awaaz sunne mein samasya aayi, kripya phir se bolein.';
        setNoiseWarning(msg);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });

    if (recognizer) {
      recognizerRef.current = recognizer;
      setIsListening(true);
      setLiveTranscript('Sun raha hoon...');
      recognizer.start();
    }
  };

  const handleResetDemoData = () => {
    stopSpeaking();
    setCustomers(INITIAL_CUSTOMERS);
    setStockItems(INITIAL_STOCK_ITEMS);
    setUndoStack([]);
    setDisambiguation(null);
    setNoiseWarning(null);
    setWhatsappToast(null);
    setExpandedCustomerId('cust-ramesh');
    setLastActiveCustomerId('cust-ramesh');
    setLiveTranscript('');
    setParsedDebug({ intent: 'RESET', confidence: 1.0, amount: null });
    const msg = 'Demo data reset kar diya gaya hai.';
    setAssistantReply(msg);
    speakHindi(msg, { muted: isMuted });
  };

  const handleToggleMute = () => {
    if (!isMuted) stopSpeaking();
    setIsMuted((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-slate-200/80 flex justify-center">
      {/* Mobile-First Shop Counter Frame */}
      <div className="w-full max-w-md min-h-screen bg-slate-50 shadow-2xl flex flex-col relative">
        {/* Top Header */}
        <header className="bg-emerald-700 text-white px-4 pt-4 pb-3.5 rounded-b-3xl shadow-md sticky top-0 z-20">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-1.5">
                <span>KiranaKhata</span>
                <span className="text-emerald-200 font-semibold text-sm">Voice</span>
              </h1>
              <p className="text-[11px] text-emerald-100/90">
                Hands-free Hindi/Hinglish Udhaar Ledger
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-pressed={isMuted}
                aria-label={isMuted ? 'Unmute Hindi Voice' : 'Mute Hindi Voice'}
                className="p-2 rounded-xl bg-emerald-800/70 hover:bg-emerald-800 text-emerald-50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleResetDemoData}
                aria-label="Reset Demo Data"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-emerald-800/70 hover:bg-emerald-800 text-[11px] font-semibold text-emerald-50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          {/* Live Counters */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-emerald-800/60 border border-emerald-500/40 px-3 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">
                Total Pending Udhaar
              </span>
              <span className="text-xl font-extrabold tabular-nums">
                ₹{formatINR(totalPendingUdhaar)}
              </span>
            </div>
            <div className="rounded-2xl bg-emerald-800/60 border border-emerald-500/40 px-3 py-2 flex items-center justify-between">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">
                  Low Stock Alert
                </span>
                <span className="text-xl font-extrabold tabular-nums">
                  {stockItems.length}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-extrabold">
                Reorder
              </span>
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 px-4 pt-3 pb-44 space-y-3.5 overflow-y-auto">
          {/* Live Assistant Strip */}
          <section
            aria-label="Voice Assistant Status"
            className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Khata Assistant
              </span>
              <div className="flex items-center gap-1 flex-wrap justify-end">
                <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                  INTENT: {parsedDebug.intent}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                    parsedDebug.confidence < 0.7
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  CONF: {parsedDebug.confidence}
                </span>
                {parsedDebug.amount !== null && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-mono text-[10px] font-bold">
                    AMT: ₹{formatINR(parsedDebug.amount)}
                  </span>
                )}
              </div>
            </div>

            {liveTranscript && (
              <p className="text-xs text-slate-500 italic mb-1">
                &ldquo;{liveTranscript}&rdquo;
              </p>
            )}

            <p aria-live="polite" className="text-sm font-semibold text-slate-900">
              {assistantReply}
            </p>

            {/* Noise Confidence Gate Amber Warning Banner */}
            {noiseWarning && (
              <div
                role="alert"
                className="mt-2.5 rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 flex items-start gap-2 text-amber-900"
              >
                <AlertTriangle
                  className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <span className="font-bold block">Noise Confidence Gate Blocked</span>
                  <span>{noiseWarning}</span>
                </div>
              </div>
            )}

            {/* Disambiguation Cards */}
            {disambiguation && (
              <div className="mt-3 pt-2.5 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Sahi grahak chunein:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {disambiguation.candidates.map((cand) => (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => handleResolveDisambiguation(cand)}
                      className="rounded-xl border-2 border-emerald-500 bg-emerald-50/70 hover:bg-emerald-100 p-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                    >
                      <span className="block text-xs font-extrabold text-slate-900">
                        {cand.name}
                      </span>
                      <span className="block text-[11px] font-semibold text-emerald-700 mt-0.5">
                        Baaki: ₹{formatINR(cand.balance)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Two Tabs: Udhaar Khata & Stock Reorder */}
          <div
            role="tablist"
            aria-label="Ledger Views"
            className="grid grid-cols-2 gap-1.5 bg-slate-200/80 p-1 rounded-2xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'udhaar'}
              onClick={() => setActiveTab('udhaar')}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                activeTab === 'udhaar'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Udhaar Khata ({customers.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stock'}
              onClick={() => setActiveTab('stock')}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                activeTab === 'stock'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="w-3.5 h-3.5" aria-hidden="true" />
              Stock Reorder ({stockItems.length})
            </button>
          </div>

          {/* Tab Panels */}
          {activeTab === 'udhaar' ? (
            <section aria-label="Udhaar Khata Customers" className="space-y-3">
              {customers.map((customer) => (
                <CustomerCard
                  key={customer.id}
                  customer={customer}
                  isExpanded={expandedCustomerId === customer.id}
                  isHighlighted={highlightedId === customer.id}
                  onToggleExpand={(id) =>
                    setExpandedCustomerId((prev) => (prev === id ? null : id))
                  }
                  onSendWhatsApp={(cust) => {
                    showWhatsAppToast(cust);
                    const msg = `${cust.name} ko ₹${formatINR(
                      cust.balance
                    )} ka WhatsApp reminder bhej diya hai.`;
                    setAssistantReply(msg);
                    setParsedDebug({
                      intent: 'SEND_WHATSAPP',
                      confidence: 1.0,
                      amount: cust.balance,
                    });
                    speakHindi(msg, { muted: isMuted });
                  }}
                />
              ))}
            </section>
          ) : (
            <section aria-label="Stock Reorder List">
              <StockReorderList
                items={stockItems}
                highlightedId={highlightedId}
                onMarkOrdered={(id) => {
                  pushUndoSnapshot('REMOVE_STOCK');
                  setStockItems((prev) => prev.filter((item) => item.id !== id));
                }}
              />
            </section>
          )}
        </main>

        {/* Accessible Toast Notification Region (WhatsApp Payment Reminder Preview) */}
        <div
          role="region"
          aria-label="Notifications"
          className="fixed bottom-44 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[26rem] z-30 pointer-events-none"
        >
          {whatsappToast && (
            <div className="pointer-events-auto rounded-2xl bg-emerald-950 text-white p-3.5 shadow-xl border border-emerald-700">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-600 text-white shrink-0">
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-emerald-200">
                      WhatsApp Reminder Preview
                    </p>
                    <p className="text-[11px] text-emerald-100/80">
                      To: {whatsappToast.customerName} ({whatsappToast.phone})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setWhatsappToast(null)}
                  aria-label="Close notification"
                  className="p-1 rounded-lg text-emerald-200 hover:bg-emerald-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-xs bg-emerald-900/80 rounded-xl p-2.5 text-emerald-50 border border-emerald-800">
                {whatsappToast.message}
              </p>
            </div>
          )}
        </div>

        {/* Sticky Bottom Area: Simulator Chips + Dock */}
        <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 backdrop-blur-md border-t border-slate-200 z-20">
          {/* Quick Voice Command Simulator Chips */}
          <div className="px-3 pt-2 pb-1.5 border-b border-slate-100">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
              Quick Voice Simulator (1-Tap Test)
            </p>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {SIMULATOR_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => processUtterance(chip.utterance, chip.confidence)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                    chip.badge === 'NOISE_GATE'
                      ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                      : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-900'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Dock */}
          <div className="px-5 py-2.5 flex items-center justify-between">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[64px] py-1.5 px-2 rounded-2xl text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                undoStack.length > 0
                  ? 'text-slate-700 hover:bg-slate-100'
                  : 'text-slate-300 cursor-not-allowed'
              }`}
            >
              <div className="relative">
                <Undo2 className="w-5 h-5" aria-hidden="true" />
                {undoStack.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-emerald-600 text-white text-[9px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center">
                    {undoStack.length}
                  </span>
                )}
              </div>
              <span className="text-[11px]">Undo</span>
            </button>

            {/* 64px Pulsing Boliye Microphone Button */}
            <div className="relative flex flex-col items-center -mt-5">
              {isListening && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 w-16 h-16 rounded-full bg-emerald-400 animate-pulse-ring"
                />
              )}
              <button
                type="button"
                onClick={handleToggleMic}
                aria-pressed={isListening}
                aria-label={isListening ? 'Stop listening' : 'Boliye - Start voice command'}
                className={`relative w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-lg transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  isListening
                    ? 'bg-red-600 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-6 h-6" aria-hidden="true" />
                ) : (
                  <Mic className="w-6 h-6" aria-hidden="true" />
                )}
                <span className="text-[10px] font-extrabold tracking-wide mt-0.5">
                  {isListening ? 'Stop' : 'Boliye'}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsHisabOpen(true)}
              className="flex flex-col items-center justify-center gap-0.5 min-w-[64px] py-1.5 px-2 rounded-2xl text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <Calculator className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px]">Quick Hisab</span>
            </button>
          </div>
        </footer>

        <QuickHisabModal
          isOpen={isHisabOpen}
          onClose={() => setIsHisabOpen(false)}
          customers={customers}
          stockItems={stockItems}
          totalPending={totalPendingUdhaar}
        />
      </div>
    </div>
  );
}
