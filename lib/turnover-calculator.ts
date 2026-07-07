import Papa from 'papaparse';

export interface FOTrade {
  symbol: string;
  date: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  value: number;
  segment: 'FUT' | 'OPT';
}

export interface TurnoverResult {
  totalBuyTurnover: number;
  totalSellTurnover: number;
  totalTurnover: number;
  tradeCount: number;
  isFutures: boolean;
  isOptions: boolean;
  auditRequired: boolean;
  auditThreshold: number;
  recommendedITR: string;
  estimatedTaxAuditReason: string;
  parsedTrades: FOTrade[];
  warnings: string[];
}

export function parseZerodhaTradebook(csvText: string): FOTrade[] {
  const results = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const trades: FOTrade[] = [];

  for (const row of results.data as any[]) {
    const symbol = (row.symbol || row.Symbol || '').toUpperCase().trim();
    if (!symbol) continue;

    const segmentRaw = (row.segment || row.Segment || '').toUpperCase();
    const isFO = segmentRaw.includes('F&O') || segmentRaw.includes('FO') || 
                 symbol.includes('FUT') || symbol.includes('CE') || symbol.includes('PE');

    if (!isFO) continue;

    const sideRaw = (row.trade_type || row['Trade Type'] || row.side || '').toUpperCase();
    const side: 'BUY' | 'SELL' = sideRaw.includes('B') || sideRaw === 'BUY' ? 'BUY' : 'SELL';

    const quantity = parseFloat(row.quantity || row.Quantity || row['Qty'] || '0') || 0;
    const price = parseFloat(row.price || row.Price || '0') || 0;
    let value = parseFloat(row.value || row.Value || row['Trade Value'] || '0') || 0;

    if (!value && quantity && price) {
      value = quantity * price;
    }

    let segment: 'FUT' | 'OPT' = 'FUT';
    if (symbol.includes('CE') || symbol.includes('PE') || segmentRaw.includes('OPT')) {
      segment = 'OPT';
    }

    if (quantity > 0 && price > 0) {
      trades.push({
        symbol,
        date: row.date || row.Date || row['Trade Date'] || '',
        side,
        quantity,
        price,
        value,
        segment,
      });
    }
  }

  return trades;
}

export function calculateTurnover(trades: FOTrade[]): TurnoverResult {
  let totalBuy = 0;
  let totalSell = 0;
  let futuresCount = 0;
  let optionsCount = 0;
  const warnings: string[] = [];

  for (const t of trades) {
    if (t.side === 'BUY') {
      totalBuy += t.value;
    } else {
      totalSell += t.value;
    }

    if (t.segment === 'FUT') futuresCount++;
    else optionsCount++;
  }

  const totalTurnover = totalBuy + totalSell;
  const tradeCount = trades.length;

  const auditThreshold = 10000000;
  const auditRequired = totalTurnover > auditThreshold;

  let recommendedITR = 'ITR-3';
  let reason = '';

  if (auditRequired) {
    recommendedITR = 'ITR-3 + Tax Audit (Form 3CA/3CB)';
    reason = `Turnover ₹${(totalTurnover / 10000000).toFixed(2)} Cr exceeds ₹1 Cr threshold.`;
  } else if (totalTurnover > 5000000) {
    reason = 'High turnover — consider maintaining proper books.';
  }

  if (futuresCount > 0 && optionsCount > 0) {
    warnings.push('Mixed futures + options trades detected. Turnover is aggregated.');
  }

  return {
    totalBuyTurnover: Math.round(totalBuy),
    totalSellTurnover: Math.round(totalSell),
    totalTurnover: Math.round(totalTurnover),
    tradeCount,
    isFutures: futuresCount > 0,
    isOptions: optionsCount > 0,
    auditRequired,
    auditThreshold,
    recommendedITR,
    estimatedTaxAuditReason: reason || 'Turnover below audit threshold.',
    parsedTrades: trades,
    warnings,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
