export type Instrument = "futures" | "options";
export type Side = "buy" | "sell";
export type Broker = "zerodha" | "angel" | "upstox" | "dhan" | "groww";

export interface TradeInput {
  instrument: Instrument;
  side: Side;
  quantity: number;
  price: number;
  strike?: number;
  isExercise?: boolean;
}

export interface ChargeBreakdown {
  grossValue: number;
  brokerage: number;
  stt: number;
  exchangeTxn: number;
  sebi: number;
  gst: number;
  stampDuty: number;
  totalCharges: number;
  netValue: number;
  notes: string[];
}

const BROKERAGE: Record<Broker, { futures: number | "percent"; options: number }> = {
  zerodha: { futures: 0.0003, options: 20 },
  angel: { futures: 20, options: 20 },
  upstox: { futures: 0.0003, options: 20 },
  dhan: { futures: 20, options: 20 },
  groww: { futures: 0.0003, options: 20 },
};

export function calculateFOCharges(
  input: TradeInput,
  broker: Broker = "zerodha"
): ChargeBreakdown {
  const { instrument, side, quantity, price, isExercise = false } = input;

  const notional = quantity * price;

  let brokerage = 0;
  const brokerFee = BROKERAGE[broker];

  if (instrument === "futures") {
    const pct = typeof brokerFee.futures === "number" ? brokerFee.futures : 0.0003;
    const pctAmount = notional * pct;
    brokerage = Math.min(pctAmount, 20);
  } else {
    brokerage = brokerFee.options;
  }

  let stt = 0;
  if (instrument === "futures") {
    if (side === "sell") {
      stt = notional * 0.000125;
    }
  } else {
    if (side === "sell" || isExercise) {
      stt = notional * 0.000625;
    }
  }

  let exchangeTxn = 0;
  if (instrument === "futures") {
    exchangeTxn = notional * 0.0000183;
  } else {
    exchangeTxn = notional * 0.0003553;
  }

  const sebi = (notional / 10000000) * 10;

  let stamp = 0;
  if (side === "buy") {
    stamp = instrument === "futures" 
      ? notional * 0.00002
      : notional * 0.00003;
  }

  const gstBase = brokerage + exchangeTxn + sebi;
  const gst = gstBase * 0.18;

  const totalCharges = brokerage + stt + exchangeTxn + sebi + gst + stamp;

  const netValue = side === "buy" 
    ? notional + totalCharges 
    : notional - totalCharges;

  const notes: string[] = [];
  if (instrument === "options" && isExercise) {
    notes.push("Exercise: STT applied as sell leg.");
  }
  if (brokerage === 20 && instrument === "futures") {
    notes.push("Brokerage capped at ₹20 (0.03% was higher).");
  }

  return {
    grossValue: Math.round(notional),
    brokerage: Math.round(brokerage * 100) / 100,
    stt: Math.round(stt * 100) / 100,
    exchangeTxn: Math.round(exchangeTxn * 100) / 100,
    sebi: Math.round(sebi * 100) / 100,
    gst: Math.round(gst * 100) / 100,
    stampDuty: Math.round(stamp * 100) / 100,
    totalCharges: Math.round(totalCharges * 100) / 100,
    netValue: Math.round(netValue * 100) / 100,
    notes,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
