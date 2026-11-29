/**
 * Custom deterministic Hinglish / Hindi NLP Intent Parser for KiranaKhata Voice.
 * Pure JavaScript — zero external APIs or secret keys required.
 */

const CONFIDENCE_THRESHOLD = 0.70;

const DEVANAGARI_DIGITS = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const DEVANAGARI_WORD_MAP = [
  ['रमेश', 'ramesh'],
  ['सुरेश', 'suresh'],
  ['शर्मा', 'sharma'],
  ['अनीता', 'anita'],
  ['अनिता', 'anita'],
  ['वर्मा', 'verma'],
  ['रुपये', 'rupaye'],
  ['रुपए', 'rupaye'],
  ['लिख दो', 'likh do'],
  ['लिखो', 'likho'],
  ['जोड़ दो', 'jod do'],
  ['जमा', 'jama'],
  ['दिए', 'diye'],
  ['कुल', 'total'],
  ['टोटल', 'total'],
  ['कितना', 'kitna'],
  ['हुआ', 'hua'],
  ['बाकी', 'baaki'],
  ['व्हाट्सएप', 'whatsapp'],
  ['व्हाट्सऐप', 'whatsapp'],
  ['भेज दो', 'bhej do'],
  ['भेजो', 'bhejo'],
  ['हाँ', 'haan'],
  ['हां', 'haan'],
  ['टाटा नमक', 'tata namak'],
  ['नमक', 'namak'],
  ['खत्म', 'khatam'],
  ['होने वाला', 'hone wala'],
  ['लिस्ट में', 'list mein'],
  ['डाल दो', 'daal do'],
  ['पिछली', 'pichli'],
  ['एंट्री', 'entry'],
  ['हटा दो', 'hata do'],
  ['कैंसल', 'cancel'],
  ['करो', 'karo'],
  ['चीनी', 'chini'],
  ['तेल', 'tel'],
  ['आटा', 'atta'],
  ['दाल', 'dal'],
  ['तूर दाल', 'toor dal'],
  ['चावल', 'chawal'],
  ['चाय पत्ती', 'chai patti'],
  ['दूध', 'doodh'],
  ['साबुन', 'sabun'],
  ['किलो', 'kilo'],
  ['पैकेट', 'packet'],
  ['सौ', 'sau'],
  ['हज़ार', 'hazaar'],
  ['हजार', 'hazaar'],
  ['एक', 'ek'],
  ['दो', 'do'],
  ['तीन', 'teen'],
  ['चार', 'char'],
  ['पाँच', 'paanch'],
  ['पांच', 'paanch'],
  ['जी', 'ji'],
  ['के', 'ke'],
  ['का', 'ka'],
  ['की', 'ki'],
  ['ने', 'ne'],
  ['पर', 'par'],
  ['पे', 'pe'],
  ['नाम', 'naam'],
  ['और', 'aur'],
];

const HINDI_UNITS = {
  ek: 1,
  aik: 1,
  do: 2,
  teen: 3,
  char: 4,
  chaar: 4,
  paanch: 5,
  panch: 5,
  chhe: 6,
  che: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  gyarah: 11,
  barah: 12,
  terah: 13,
  chaudah: 14,
  pandrah: 15,
  solah: 16,
  satrah: 17,
  atharah: 18,
  unnis: 19,
  bees: 20,
  pachees: 25,
  tees: 30,
  chalis: 40,
  pachas: 50,
  pachaas: 50,
  saath: 60,
  sattar: 70,
  assi: 80,
  nabbe: 90,
};

const UNIT_WORDS = new Set([
  'kilo',
  'kg',
  'gram',
  'gm',
  'g',
  'litre',
  'liter',
  'ltr',
  'ml',
  'packet',
  'pack',
  'pouch',
  'bottle',
  'botal',
  'piece',
  'pcs',
  'dabba',
  'bori',
  'darjan',
  'dozen',
]);

const QUANTITY_WORD_TO_NUM = {
  ek: '1',
  aik: '1',
  do: '2',
  teen: '3',
  char: '4',
  chaar: '4',
  paanch: '5',
  panch: '5',
  chhe: '6',
  saat: '7',
  aath: '8',
  nau: '9',
  das: '10',
  aadha: '0.5',
  adha: '0.5',
  pav: '0.25',
  dedh: '1.5',
  dhai: '2.5',
};

const STOP_WORDS = new Set([
  'ke', 'ka', 'ki', 'ko', 'ne', 'pe', 'par', 'se', 'aur', 'mein', 'me',
  'ji', 'bhai', 'bhaiya', 'sahab', 'naam', 'khate', 'khata', 'rupaye',
  'rupye', 'rupaiye', 'rupees', 'rs', 'inr', 'likh', 'likho', 'do',
  'jod', 'kar', 'diye', 'diya', 'jama', 'total', 'kitna', 'kitne',
  'hua', 'hue', 'hai', 'hain', 'baaki', 'baki', 'kya', 'haan', 'han',
  'whatsapp', 'bhej', 'bhejo', 'khatam', 'hone', 'wala', 'wali', 'list',
  'daal', 'dalo', 'pichli', 'entry', 'hata', 'cancel', 'karo', 'undo',
  'ek', 'teen', 'char', 'paanch', 'sau', 'hazaar', 'hajar', 'kilo', 'kg',
  'packet', 'chini', 'tel', 'namak', 'tata', 'atta', 'dal', 'toor',
  'chawal', 'chai', 'patti', 'parle', 'parle-g', 'sabun', 'doodh',
]);

const GROCERY_ITEMS = [
  { key: 'tata namak', label: 'Tata Namak' },
  { key: 'fortune soyabean oil', label: 'Fortune Soyabean Oil' },
  { key: 'soyabean oil', label: 'Soyabean Oil' },
  { key: 'mustard oil', label: 'Mustard Oil' },
  { key: 'aashirvaad atta', label: 'Aashirvaad Atta' },
  { key: 'toor dal', label: 'Toor Dal' },
  { key: 'moong dal', label: 'Moong Dal' },
  { key: 'chana dal', label: 'Chana Dal' },
  { key: 'chai patti', label: 'Chai Patti' },
  { key: 'parle-g', label: 'Parle-G' },
  { key: 'parle g', label: 'Parle-G' },
  { key: 'amul butter', label: 'Amul Butter' },
  { key: 'surf excel', label: 'Surf Excel' },
  { key: 'tel ka packet', label: 'Tel ka Packet' },
  { key: 'chini', label: 'Chini' },
  { key: 'sugar', label: 'Chini' },
  { key: 'tel', label: 'Tel' },
  { key: 'oil', label: 'Tel' },
  { key: 'namak', label: 'Namak' },
  { key: 'salt', label: 'Namak' },
  { key: 'atta', label: 'Atta' },
  { key: 'dal', label: 'Dal' },
  { key: 'chawal', label: 'Chawal' },
  { key: 'rice', label: 'Chawal' },
  { key: 'sabun', label: 'Sabun' },
  { key: 'soap', label: 'Sabun' },
  { key: 'doodh', label: 'Doodh' },
  { key: 'milk', label: 'Doodh' },
  { key: 'maggi', label: 'Maggi' },
  { key: 'besan', label: 'Besan' },
  { key: 'suji', label: 'Suji' },
  { key: 'haldi', label: 'Haldi' },
  { key: 'mirchi', label: 'Mirchi' },
  { key: 'ghee', label: 'Ghee' },
  { key: 'poha', label: 'Poha' },
  { key: 'jeera', label: 'Jeera' },
  { key: 'biscuit', label: 'Biscuit' },
];

/**
 * Normalize Devanagari & Hinglish text into lowercase clean Hinglish tokens.
 */
export function normalizeUtterance(rawText = '') {
  let text = String(rawText).trim();
  // Convert Devanagari digits
  text = text.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] || d);
  // Replace known Devanagari phrases/words with Hinglish equivalents
  for (const [dev, hinglish] of DEVANAGARI_WORD_MAP) {
    if (text.includes(dev)) {
      text = text.split(dev).join(` ${hinglish} `);
    }
  }
  return text
    .toLowerCase()
    .replace(/₹/g, ' ₹ ')
    .replace(/[.,!?।]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Standard Levenshtein edit distance between two strings.
 */
export function levenshteinDistance(a = '', b = '') {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (!s.length) return t.length;
  if (!t.length) return s.length;

  const prev = Array.from({ length: t.length + 1 }, (_, i) => i);
  const curr = new Array(t.length + 1);

  for (let i = 1; i <= s.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= t.length; j += 1) {
      prev[j] = curr[j];
    }
  }
  return prev[t.length];
}

/**
 * Format integer amount in Indian numbering system (e.g., 1,250).
 */
export function formatINR(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return num.toLocaleString('en-IN');
}

/**
 * Parse spoken Hindi number words from a token slice.
 * Handles: "ek", "do", "teen", "paanch", "sau", "do sau", "paanch sau", "hazaar",
 * "ek hazaar paanch sau", "dedh sau", "dhai sau", "sadhe teen sau".
 */
function parseHindiNumberWords(phrase) {
  const tokens = phrase.split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;

  // Special half-multiplier phrases
  if (phrase.includes('dedh sau')) return 150;
  if (phrase.includes('dhai sau')) return 250;
  if (phrase.includes('sadhe teen sau')) return 350;
  if (phrase.includes('sadhe char sau')) return 450;
  if (phrase.includes('dedh hazaar') || phrase.includes('dedh hajar')) return 1500;
  if (phrase.includes('dhai hazaar') || phrase.includes('dhai hajar')) return 2500;

  let total = 0;
  let current = 0;
  let matchedAny = false;

  for (const token of tokens) {
    if (HINDI_UNITS[token] !== undefined) {
      current += HINDI_UNITS[token];
      matchedAny = true;
    } else if (token === 'sau') {
      current = (current === 0 ? 1 : current) * 100;
      matchedAny = true;
    } else if (token === 'hazaar' || token === 'hajar') {
      total += (current === 0 ? 1 : current) * 1000;
      current = 0;
      matchedAny = true;
    }
  }

  if (!matchedAny) return null;
  return total + current;
}

/**
 * Extract rupee amount from digits ("350", "₹500") OR spoken Hindi number words.
 * Avoids confusing item quantities like "do kilo chini" with rupee amounts.
 */
export function extractAmount(normalizedText) {
  // 1. Explicit currency-anchored digits: "₹500", "rs 350", "350 rupaye"
  const currencyBefore = normalizedText.match(/(?:₹|rs\.?|inr)\s*([\d,]+)/i);
  if (currencyBefore) {
    return parseInt(currencyBefore[1].replace(/,/g, ''), 10);
  }

  const currencyAfter = normalizedText.match(/([\d,]+)\s*(?:rupaye|rupye|rupaiye|rupees|rs\.?|₹)/i);
  if (currencyAfter) {
    return parseInt(currencyAfter[1].replace(/,/g, ''), 10);
  }

  // 2. Spoken Hindi number words right before "rupaye"/"rupees"
  const hindiBeforeCurrency = normalizedText.match(
    /((?:(?:ek|aik|do|teen|char|chaar|paanch|panch|chhe|che|saat|aath|nau|das|gyarah|barah|pandrah|bees|pachees|tees|chalis|pachas|pachaas|saath|sattar|assi|nabbe|dedh|dhai|sadhe|sau|hazaar|hajar)\s*)+)\s*(?:rupaye|rupye|rupaiye|rupees|rs)/i
  );
  if (hindiBeforeCurrency) {
    const val = parseHindiNumberWords(hindiBeforeCurrency[1].trim());
    if (val && val > 0) return val;
  }

  // 3. Spoken Hindi compound with "sau" or "hazaar" not followed by unit words
  const tokens = normalizedText.split(/\s+/);
  const cleanedTokens = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const next = tokens[i + 1];
    if (next && UNIT_WORDS.has(next)) {
      // Skip quantity token attached to a unit (e.g., "do kilo")
      i += 1;
      continue;
    }
    cleanedTokens.push(tokens[i]);
  }
  const cleaned = cleanedTokens.join(' ');

  const standaloneDigit = cleaned.match(/\b([\d,]{1,6})\b/);
  if (standaloneDigit) {
    const parsed = parseInt(standaloneDigit[1].replace(/,/g, ''), 10);
    if (parsed > 0) return parsed;
  }

  const sauOrHazaar = cleaned.match(
    /((?:(?:ek|aik|do|teen|char|chaar|paanch|panch|chhe|che|saat|aath|nau|das|dedh|dhai|sadhe|sau|hazaar|hajar)\s*)+)/i
  );
  if (sauOrHazaar && (sauOrHazaar[1].includes('sau') || sauOrHazaar[1].includes('hazaar') || sauOrHazaar[1].includes('hajar'))) {
    const val = parseHindiNumberWords(sauOrHazaar[1].trim());
    if (val && val > 0) return val;
  }

  return null;
}

/**
 * Extract grocery items and Hinglish quantities from utterance.
 * Example: "do kilo chini aur ek tel ka packet" -> ["2 kg Chini", "1 Tel ka Packet"]
 */
export function extractGroceryItems(normalizedText) {
  const foundItems = [];
  const usedLabels = new Set();

  // Split by "aur" / "," / "and" to inspect clauses cleanly
  const clauses = normalizedText.split(/\b(?:aur|and|,)\b/);

  for (const clause of clauses) {
    const trimmed = clause.trim();
    if (!trimmed) continue;

    for (const item of GROCERY_ITEMS) {
      const idx = trimmed.indexOf(item.key);
      if (idx === -1) continue;

      // Avoid matching substring "dal" if "toor dal" already matched in this clause
      if (usedLabels.has(item.label)) continue;
      if (item.key === 'dal' && usedLabels.has('Toor Dal')) continue;
      if (item.key === 'tel' && usedLabels.has('Tel ka Packet')) continue;
      if (item.key === 'namak' && usedLabels.has('Tata Namak')) continue;
      if (item.key === 'oil' && (usedLabels.has('Fortune Soyabean Oil') || usedLabels.has('Soyabean Oil'))) continue;

      // Look before the item for quantity + unit
      const prefix = trimmed.slice(0, idx).trim();
      const prefixTokens = prefix.split(/\s+/).filter(Boolean);
      const lastToken = prefixTokens[prefixTokens.length - 1];
      const secondLastToken = prefixTokens[prefixTokens.length - 2];

      let qtyPrefix = '';
      if (lastToken && UNIT_WORDS.has(lastToken)) {
        const unitLabel = lastToken === 'kilo' || lastToken === 'kg' ? 'kg' : lastToken;
        const numWord = QUANTITY_WORD_TO_NUM[secondLastToken] || (/^\d+$/.test(secondLastToken) ? secondLastToken : '');
        qtyPrefix = numWord ? `${numWord} ${unitLabel} ` : `${unitLabel} `;
      } else if (lastToken && (QUANTITY_WORD_TO_NUM[lastToken] || /^\d+$/.test(lastToken))) {
        const numWord = QUANTITY_WORD_TO_NUM[lastToken] || lastToken;
        qtyPrefix = `${numWord} `;
      }

      usedLabels.add(item.label);
      foundItems.push(`${qtyPrefix}${item.label}`.trim());
      break;
    }
  }

  return foundItems;
}

/**
 * Match customer(s) using exact token match or Levenshtein fuzzy match (distance <= 2).
 * Returns { customer, candidates, matchType }.
 */
export function matchCustomers(normalizedText, customers = []) {
  const tokens = normalizedText
    .split(/\s+/)
    .filter((tok) => tok.length >= 3 && !STOP_WORDS.has(tok) && !/^\d+$/.test(tok));

  if (!tokens.length || !customers.length) {
    return { customer: null, candidates: [], matchType: 'none' };
  }

  // 1. Check full-name substring match first
  for (const cust of customers) {
    if (normalizedText.includes(cust.name.toLowerCase())) {
      return { customer: cust, candidates: [cust], matchType: 'exact_full' };
    }
  }

  // 2. Score each customer by first-name and last-name exact/fuzzy matches
  const firstMatches = [];
  const lastMatches = [];

  for (const cust of customers) {
    const nameParts = cust.name.toLowerCase().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts[nameParts.length - 1] || '';

    let bestFirstDist = Infinity;
    let bestLastDist = Infinity;

    for (const tok of tokens) {
      const fDist = levenshteinDistance(tok, firstName);
      if (fDist <= 2 && fDist < bestFirstDist) {
        bestFirstDist = fDist;
      }
      if (lastName && lastName !== firstName) {
        const lDist = levenshteinDistance(tok, lastName);
        if (lDist <= 2 && lDist < bestLastDist) {
          bestLastDist = lDist;
        }
      }
    }

    if (bestFirstDist <= 2) {
      firstMatches.push({ cust, dist: bestFirstDist });
    } else if (bestLastDist <= 2) {
      lastMatches.push({ cust, dist: bestLastDist });
    }
  }

  if (firstMatches.length === 1) {
    return {
      customer: firstMatches[0].cust,
      candidates: [firstMatches[0].cust],
      matchType: firstMatches[0].dist === 0 ? 'exact_first' : 'fuzzy_first',
    };
  }

  if (firstMatches.length > 1) {
    firstMatches.sort((a, b) => a.dist - b.dist);
    if (firstMatches[0].dist < firstMatches[1].dist) {
      return {
        customer: firstMatches[0].cust,
        candidates: [firstMatches[0].cust],
        matchType: 'fuzzy_first',
      };
    }
    return {
      customer: null,
      candidates: firstMatches.map((m) => m.cust),
      matchType: 'ambiguous',
    };
  }

  if (lastMatches.length === 1) {
    return {
      customer: lastMatches[0].cust,
      candidates: [lastMatches[0].cust],
      matchType: lastMatches[0].dist === 0 ? 'exact_last' : 'fuzzy_last',
    };
  }

  if (lastMatches.length > 1) {
    return {
      customer: null,
      candidates: lastMatches.map((m) => m.cust),
      matchType: 'ambiguous',
    };
  }

  return { customer: null, candidates: [], matchType: 'none' };
}

/**
 * Extract stock item name for ADD_STOCK intent.
 */
function extractStockItemName(rawText, normalizedText) {
  for (const item of GROCERY_ITEMS) {
    if (normalizedText.includes(item.key)) {
      return item.label;
    }
  }
  // Fallback: take words before "khatam" / "list" / "reorder"
  const beforeKeyword = rawText
    .replace(/(?:khatam|hone wala hai|list mein daal do|list me dal do|reorder|stock|kam hai)/gi, '')
    .replace(/[,]+/g, '')
    .trim();
  if (beforeKeyword.length >= 2) {
    return beforeKeyword
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }
  return 'General Grocery Item';
}

/**
 * Main intent parser entry point.
 * @param {string} rawUtterance
 * @param {object} options - { confidence, customers, lastActiveCustomer }
 */
export function parseVoiceCommand(
  rawUtterance,
  { confidence = 0.92, customers = [], lastActiveCustomer = null } = {}
) {
  const trimmed = String(rawUtterance || '').trim();

  // Noise Confidence Gate
  if (confidence < CONFIDENCE_THRESHOLD || trimmed.length < 3) {
    return {
      intent: 'LOW_CONFIDENCE',
      blocked: true,
      confidence,
      rawUtterance: trimmed,
      amount: null,
      items: [],
      customer: null,
      candidates: [],
      reply: 'Awaaz saaf nahi aayi, kripya phir se bolein.',
    };
  }

  const normalized = normalizeUtterance(trimmed);

  // 1. UNDO_LAST
  if (
    /\b(pichli entry|hata do|undo|cancel|wapas|mitao|galti)\b/i.test(normalized)
  ) {
    return {
      intent: 'UNDO_LAST',
      blocked: false,
      confidence,
      rawUtterance: trimmed,
      amount: null,
      items: [],
      customer: null,
      candidates: [],
      reply: 'Aakhri entry hata di gayi hai.',
    };
  }

  // 2. SEND_WHATSAPP
  if (
    /\b(whatsapp|reminder|bhej do|bhejo|message bhej)\b/i.test(normalized) ||
    (/^\s*(haan|han|yes|ok|theek hai)\s*$/i.test(normalized) && lastActiveCustomer)
  ) {
    const { customer } = matchCustomers(normalized, customers);
    const targetCustomer = customer || lastActiveCustomer || customers[0] || null;
    return {
      intent: 'SEND_WHATSAPP',
      blocked: false,
      confidence,
      rawUtterance: trimmed,
      amount: targetCustomer ? targetCustomer.balance : null,
      items: [],
      customer: targetCustomer,
      candidates: targetCustomer ? [targetCustomer] : [],
      reply: targetCustomer
        ? `${targetCustomer.name} ko ₹${formatINR(targetCustomer.balance)} ka WhatsApp reminder bhej diya hai.`
        : 'WhatsApp payment reminder bhej diya hai.',
    };
  }

  // 3. ADD_STOCK
  if (
    /\b(khatam|hone wala|list mein|list me|reorder|stock|mangwa|manga|kam hai)\b/i.test(normalized)
  ) {
    const stockItem = extractStockItemName(trimmed, normalized);
    return {
      intent: 'ADD_STOCK',
      blocked: false,
      confidence,
      rawUtterance: trimmed,
      amount: null,
      items: [stockItem],
      stockItem,
      customer: null,
      candidates: [],
      reply: `${stockItem} ko Stock Reorder list mein daal diya hai.`,
    };
  }

  const amount = extractAmount(normalized);
  const items = extractGroceryItems(normalized);
  const match = matchCustomers(normalized, customers);

  // Determine whether ledger intent is SETTLE_PAYMENT, QUERY_BALANCE, or ADD_CREDIT
  const isSettle = /\b(jama|de diye|diya|paid|payment|vasool|chukta|wapas kiye)\b/i.test(normalized);
  const isQuery = /\b(total|kitna|kitne|hisab|baaki|baki|balance)\b/i.test(normalized) && !amount;

  const targetIntent = isSettle
    ? 'SETTLE_PAYMENT'
    : isQuery
      ? 'QUERY_BALANCE'
      : 'ADD_CREDIT';

  // 4. DISAMBIGUATE when multiple customers match (e.g., "Sharma ji")
  if (match.matchType === 'ambiguous' && match.candidates.length > 1) {
    const names = match.candidates.map((c) => c.name).join(' ya ');
    // Extract shared surname if any
    const surname = match.candidates[0].name.split(' ').slice(-1)[0];
    return {
      intent: 'DISAMBIGUATE',
      blocked: false,
      confidence,
      rawUtterance: trimmed,
      amount,
      items,
      customer: null,
      candidates: match.candidates,
      pendingAction: {
        type: targetIntent,
        amount,
        items,
      },
      reply: `Kaunse ${surname} ji: ${names}?`,
    };
  }

  // 5. SETTLE_PAYMENT
  if (targetIntent === 'SETTLE_PAYMENT') {
    const targetCustomer = match.customer || lastActiveCustomer;
    if (!targetCustomer || !amount) {
      return {
        intent: 'LOW_CONFIDENCE',
        blocked: true,
        confidence,
        rawUtterance: trimmed,
        amount,
        items,
        customer: targetCustomer,
        candidates: [],
        reply: 'Grahak ka naam aur jama rashi saaf bolein, kripya phir se bolein.',
      };
    }
    const newBalance = Math.max(0, targetCustomer.balance - amount);
    return {
      intent: 'SETTLE_PAYMENT',
      blocked: false,
      confidence,
      rawUtterance: trimmed,
      amount,
      items: items.length ? items : ['Cash jama'],
      customer: targetCustomer,
      candidates: [targetCustomer],
      newBalance,
      reply: `${targetCustomer.name} ke khate se ${formatINR(amount)} rupaye jama kar liye hain. Baaki total ${formatINR(newBalance)} rupaye hai.`,
    };
  }

  // 6. QUERY_BALANCE
  if (targetIntent === 'QUERY_BALANCE') {
    const targetCustomer = match.customer || lastActiveCustomer;
    if (!targetCustomer) {
      return {
        intent: 'LOW_CONFIDENCE',
        blocked: true,
        confidence,
        rawUtterance: trimmed,
        amount: null,
        items: [],
        customer: null,
        candidates: [],
        reply: 'Kis grahak ka hisab dekhna hai? Naam phir se bolein.',
      };
    }
    return {
      intent: 'QUERY_BALANCE',
      blocked: false,
      confidence,
      rawUtterance: trimmed,
      amount: targetCustomer.balance,
      items: [],
      customer: targetCustomer,
      candidates: [targetCustomer],
      reply: `${targetCustomer.name} ka total ${formatINR(targetCustomer.balance)} rupaye baaki hai. Kya WhatsApp par bill bhejna hai?`,
    };
  }

  // 7. ADD_CREDIT
  if (match.customer && amount && amount > 0) {
    const newBalance = match.customer.balance + amount;
    return {
      intent: 'ADD_CREDIT',
      blocked: false,
      confidence,
      rawUtterance: trimmed,
      amount,
      items: items.length ? items : ['Kirana Samaan'],
      customer: match.customer,
      candidates: [match.customer],
      newBalance,
      reply: `${match.customer.name} ke khate mein ${formatINR(amount)} rupaye jod diye hain. Naya total ${formatINR(newBalance)} rupaye hai.`,
    };
  }

  return {
    intent: 'LOW_CONFIDENCE',
    blocked: true,
    confidence,
    rawUtterance: trimmed,
    amount,
    items,
    customer: match.customer,
    candidates: [],
    reply: 'Awaaz saaf nahi aayi, kripya phir se bolein.',
  };
}
