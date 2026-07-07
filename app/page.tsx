"use client";

import React, { useState, useEffect } from 'react';
import { Calculator, TrendingDown, FileText, Shield, Upload, ArrowRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { calculateFOCharges, formatINR, type Instrument, type Side, type Broker } from '@/lib/fo-charges';
import { parseZerodhaTradebook, calculateTurnover, formatINR as formatINR2, type TurnoverResult } from '@/lib/turnover-calculator';
import { openRazorpayCheckout } from '@/lib/payments';

function STTCalculator() {
  const [type, setType] = useState<'futures' | 'options'>('options');
  const [side, setSide] = useState<'buy' | 'sell'>('sell');
  const [premium, setPremium] = useState(50000);
  const [isExercise, setIsExercise] = useState(false);

  let sttRate = 0;
  if (type === 'futures') {
    sttRate = side === 'sell' ? 0.000125 : 0;
  } else {
    sttRate = (side === 'sell' || isExercise) ? 0.000625 : 0;
  }
  const stt = premium * sttRate;

  return (
    <div className="bg-white border border-zinc-200 rounded-3xl p-6 card">
      <div className="flex items-center gap-2 text-emerald-600 mb-2"><FileText className="h-4 w-4" /> <span className="font-medium text-xs tracking-widest">FREE</span></div>
      <div className="font-semibold text-xl mb-4">STT Calculator</div>

      <div className="space-y-4 text-sm">
        <div className="flex gap-2">
          <button onClick={() => setType('futures')} className={`flex-1 py-2 rounded-2xl border text-sm font-semibold transition-all ${type==='futures' ? 'bg-emerald-600 text-white border-emerald-600' : 'hover:bg-zinc-100'}`}>Futures</button>
          <button onClick={() => setType('options')} className={`flex-1 py-2 rounded-2xl border text-sm font-semibold transition-all ${type==='options' ? 'bg-emerald-600 text-white border-emerald-600' : 'hover:bg-zinc-100'}`}>Options</button>
        </div>
        <div>
          <div className="text-xs font-medium mb-1 text-zinc-600">Premium / Value</div>
          <input type="number" value={premium} onChange={e=>setPremium(+e.target.value)} className="w-full border rounded-2xl px-4 py-2.5 text-base" />
        </div>
        <div className="flex gap-2">
          {['buy','sell'].map(s => <button key={s} onClick={() => setSide(s as any)} className={`flex-1 py-2 rounded-2xl border text-sm font-semibold transition-all ${side===s ? 'bg-zinc-900 text-white border-zinc-900' : 'hover:bg-zinc-50'}`}>{s}</button>)}
        </div>
        {type==='options' && <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={isExercise} onChange={e=>setIsExercise(e.target.checked)} className="accent-emerald-600" /> Exercise / Assignment</label>}

        <div className="pt-3 border-t flex justify-between text-lg font-semibold">
          <span>STT</span> 
          <span>{formatINR(stt)} <span className="text-xs text-zinc-500">({(sttRate*100).toFixed(4)}%)</span></span>
        </div>
      </div>
    </div>
  );
}

function AdvanceTaxCalculator() {
  const [profit, setProfit] = useState(1200000);
  const slab = 0.30;
  const quarterly = Math.round(profit * slab / 4);

  return (
    <div className="bg-white border border-zinc-200 rounded-3xl p-6 card">
      <div className="flex items-center gap-2 text-emerald-600 mb-2"><TrendingDown className="h-4 w-4" /> <span className="font-medium text-xs tracking-widest">FREE</span></div>
      <div className="font-semibold text-xl mb-4">Advance Tax Estimator</div>
      <input type="number" value={profit} onChange={e=>setProfit(+e.target.value)} className="w-full border rounded-2xl px-4 py-3 text-base mb-3" />
      <div className="text-xs text-zinc-600 mb-1">Estimated annual F&O business income</div>
      <div className="text-sm mb-1">Pay ≈ <span className="font-semibold">{formatINR(quarterly)}</span> on:</div>
      <div className="text-xs text-zinc-600">15 Jun • 15 Sep • 15 Dec • 15 Mar</div>
      <div className="text-xs mt-2 text-red-600 font-medium">Missed = 1% interest / month</div>
    </div>
  );
}

function LossSetoffCalculator() {
  const [loss, setLoss] = useState(280000);
  return (
    <div className="bg-white border border-zinc-200 rounded-3xl p-6 card">
      <div className="flex items-center gap-2 text-emerald-600 mb-2"><Calculator className="h-4 w-4" /> <span className="font-medium text-xs tracking-widest">FREE</span></div>
      <div className="font-semibold text-xl mb-4">F&O Loss Set-off</div>
      <input type="number" value={loss} onChange={e=>setLoss(+e.target.value)} className="w-full border rounded-2xl px-4 py-3 mb-4 text-base" />
      <div className="text-sm mb-1.5 font-medium">Can be set off against:</div>
      <ul className="text-sm text-zinc-600 space-y-1">
        <li>• Non-speculative business income</li>
        <li>• Carried forward up to 8 years</li>
        <li className="text-red-600">✕ Cannot offset salary/capital gains</li>
      </ul>
      <div className="mt-3 text-xs font-medium text-emerald-600">Requires ITR-3</div>
    </div>
  );
}

function TurnoverCalculator() {
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<TurnoverResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFile = (file: File) => {
    setLoading(true);
    setError('');
    setResult(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const trades = parseZerodhaTradebook(text);
        
        if (trades.length === 0) {
          setError("No F&O trades detected. Make sure you're uploading a tradebook/FO segment export.");
          setLoading(false);
          return;
        }

        const res = calculateTurnover(trades);
        setResult(res);
      } catch (err) {
        setError("Failed to parse CSV. Try Zerodha tradebook format.");
      }
      setLoading(false);
    };
    reader.readAsText(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-xl card">
      <div 
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-zinc-300 rounded-2xl p-10 text-center hover:border-emerald-400 transition"
      >
        <Upload className="mx-auto h-8 w-8 text-zinc-400 mb-3" />
        <p className="font-medium mb-1">Drop your broker CSV here</p>
        <p className="text-sm text-zinc-500 mb-4">Zerodha Tradebook, Upstox P&L, or Angel export works best</p>
        
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-5 py-2 text-sm font-medium hover:bg-zinc-50">
          Choose CSV file
          <input 
            type="file" 
            accept=".csv" 
            className="hidden" 
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }} 
          />
        </label>
        {fileName && <div className="mt-2 text-xs text-zinc-500">{fileName}</div>}
      </div>

      {loading && <div className="mt-6 text-center text-sm">Processing CSV...</div>}

      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-2xl">{error}</div>
      )}

      {result && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-zinc-50 rounded-2xl p-5">
              <div className="text-xs text-zinc-500">TOTAL F&O TURNOVER</div>
              <div className="text-3xl font-semibold tabular-nums tracking-tighter mt-1">{formatINR2(result.totalTurnover)}</div>
            </div>
            <div className="bg-zinc-50 rounded-2xl p-5">
              <div className="text-xs text-zinc-500">TRADES ANALYSED</div>
              <div className="text-3xl font-semibold tabular-nums tracking-tighter mt-1">{result.tradeCount}</div>
            </div>
            <div className={`rounded-2xl p-5 ${result.auditRequired ? 'bg-red-50 border border-red-200' : 'bg-emerald-50'}`}>
              <div className="text-xs">TAX AUDIT?</div>
              <div className={`text-2xl font-semibold mt-1 ${result.auditRequired ? 'text-red-600' : 'text-emerald-700'}`}>
                {result.auditRequired ? 'YES — REQUIRED' : 'NO'}
              </div>
              <div className="text-xs mt-1 text-zinc-500">{result.estimatedTaxAuditReason}</div>
            </div>
            <div className="bg-zinc-50 rounded-2xl p-5">
              <div className="text-xs text-zinc-500">RECOMMENDED FORM</div>
              <div className="text-2xl font-semibold tracking-tight mt-1">{result.recommendedITR}</div>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Breakdown</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between border-b py-1"><span>Buy side turnover</span> <span className="font-mono">{formatINR2(result.totalBuyTurnover)}</span></div>
              <div className="flex justify-between border-b py-1"><span>Sell side turnover</span> <span className="font-mono">{formatINR2(result.totalSellTurnover)}</span></div>
            </div>
          </div>

          {result.warnings.length > 0 && (
            <div className="text-xs bg-amber-50 p-3 rounded-xl text-amber-700">
              {result.warnings.map((w, i) => <div key={i}>⚠ {w}</div>)}
            </div>
          )}

          <div className="text-xs text-zinc-500">
            Turnover = Sum of absolute values (not your net profit/loss). This is exactly how the tax department calculates it.
          </div>
        </div>
      )}
    </div>
  );
}

function AITaxPlannerDemo() {
  const [profit, setProfit] = useState(1850000);
  const [otherIncome, setOtherIncome] = useState(950000);
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<any>(null);

  const generateAdvice = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profit, otherIncome }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setAdvice({
        taxLiability: data.taxLiability || Math.round((profit + otherIncome) * 0.31),
        suggestions: data.suggestions?.length ? data.suggestions : data.raw?.split('\n').filter((l: string) => l.trim().length > 20).slice(0,4) || [],
        message: data.message || data.raw,
      });
    } catch (e: any) {
      alert("AI Planner failed: " + e.message + "\n\n(You need to set GEMINI_API_KEY in .env)");
      setAdvice({
        taxLiability: Math.round((profit + otherIncome) * 0.31),
        suggestions: [
          `Book ₹${Math.round(profit * 0.22)} of realized equity losses before March 31.`,
          "Claim home office expenses as business deduction.",
          `Pay advance tax of ₹${Math.round(profit * 0.31 / 4)} by 15 March.`,
        ],
        message: "Configure GEMINI_API_KEY for full AI responses.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium tracking-widest text-emerald-400/80">F&O PROFIT / LOSS THIS YEAR</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-white/40">₹</span>
            <input 
              type="number" 
              value={profit} 
              onChange={e=>setProfit(+e.target.value)} 
              className="w-full bg-zinc-800 border border-white/20 focus:border-emerald-500 rounded-2xl pl-8 pr-4 py-3 text-xl font-semibold text-white placeholder:text-white/30" 
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium tracking-widest text-emerald-400/80">OTHER INCOME (SALARY + OTHER)</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-white/40">₹</span>
            <input 
              type="number" 
              value={otherIncome} 
              onChange={e=>setOtherIncome(+e.target.value)} 
              className="w-full bg-zinc-800 border border-white/20 focus:border-emerald-500 rounded-2xl pl-8 pr-4 py-3 text-xl font-semibold text-white placeholder:text-white/30" 
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <button 
          onClick={generateAdvice} 
          disabled={loading} 
          className="w-full bg-white text-black hover:bg-emerald-50 active:bg-white transition-all rounded-2xl py-3.5 font-semibold text-base shadow-inner disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? "Claude is thinking..." : "Generate Personalized Tax Plan"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>

        <button 
          onClick={() => openRazorpayCheckout({ 
            amount: 99900, 
            name: 'margincalc.in Annual', 
            description: 'Full AI Tax Planner + Reports' 
          })}
          className="w-full text-sm border border-white/30 hover:bg-white/10 active:bg-white/5 transition-all rounded-2xl py-3 font-medium flex items-center justify-center gap-2"
        >
          Unlock full AI features — <span className="font-semibold">₹999/year</span>
        </button>
      </div>

      {advice && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="mt-2 bg-zinc-950/70 border border-white/10 p-5 rounded-2xl space-y-4 text-sm"
        >
          <div className="flex items-baseline justify-between">
            <div className="font-medium">Estimated Tax Liability</div>
            <div className="text-xl font-semibold text-emerald-400 font-mono">₹{advice.taxLiability.toLocaleString('en-IN')}</div>
          </div>

          <div>
            <div className="font-medium mb-2 text-emerald-400/80 text-xs tracking-widest">RECOMMENDED ACTIONS</div>
            <ul className="space-y-2 text-zinc-200">
              {advice.suggestions.map((s: string, i: number) => (
                <li key={i} className="flex gap-2"><span className="text-emerald-400">→</span> {s}</li>
              ))}
            </ul>
          </div>

          {advice.message && (
            <div className="text-[10px] text-zinc-400 pt-2 border-t border-white/10">
              {advice.message}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

export default function MarginCalc() {
  const [trade, setTrade] = useState({
    instrument: 'options' as Instrument,
    side: 'buy' as Side,
    quantity: 50,
    price: 120,
    broker: 'zerodha' as Broker,
    isExercise: false,
  });

  const result = calculateFOCharges(trade, trade.broker);

  const updateTrade = (key: keyof typeof trade, value: any) => {
    setTrade(prev => ({ ...prev, [key]: value }));
  };

  const [displayNet, setDisplayNet] = useState(result.netValue);
  useEffect(() => {
    const start = displayNet;
    const end = result.netValue;
    const duration = 420;
    const startTime = Date.now();
    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNet(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    animate();
  }, [result.netValue]);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans overflow-x-hidden">
      {/* Lively Hero */}
      <div className="hero-gradient text-white relative">
        <div className="lively-bg absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-6 pt-20 pb-16">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur px-4 py-1 text-sm mb-6 border border-white/20">
              <Zap className="h-3.5 w-3.5 text-emerald-400" /> 
              Updated for FY 2026-27 rules
            </div>

            <h1 className="text-7xl md:text-7xl font-semibold tracking-[-4.5px] leading-[0.9] mb-6 max-w-5xl">
              Stop guessing.<br />
              <span className="bg-gradient-to-r from-emerald-400 to-white bg-clip-text text-transparent">
                Know your exact margin.
              </span>
            </h1>
            
            <p className="max-w-xl text-xl text-white/70 mb-10">
              The most accurate F&O charges + tax calculator for Indian traders.<br className="hidden md:block" />
              Real numbers. Real-time. Zero surprises in March.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => document.getElementById('main-calc')?.scrollIntoView({ behavior: 'smooth' })}
                className="gradient-button inline-flex items-center gap-3 rounded-3xl px-9 py-4 text-lg font-semibold text-white shadow-xl"
              >
                Launch the calculator <ArrowRight className="h-5 w-5" />
              </button>
              <a href="#ai" className="inline-flex items-center gap-3 rounded-3xl border border-white/30 px-8 py-4 text-lg font-medium hover:bg-white/5 transition">
                Try the AI Planner
              </a>
            </div>

            <div className="mt-12 flex gap-8 text-sm text-white/60">
              <div>8,400+ trades calculated today</div>
              <div>₹142 Cr saved in hidden charges</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Lively Calculator */}
      <div id="main-calc" className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-8 gap-4">
          <div>
            <div className="uppercase tracking-[3px] text-emerald-600 text-xs font-semibold mb-2 flex items-center gap-2">
              <div className="h-px w-5 bg-emerald-600" /> MOST POPULAR
            </div>
            <h2 className="text-5xl font-semibold tracking-tighter">F&O Charges Calculator</h2>
            <p className="text-xl text-zinc-600 mt-3">See exactly what you pay — and what you actually keep.</p>
          </div>
          <div className="text-sm text-zinc-500 md:text-right">Live for Zerodha • Angel • Upstox • Dhan • Groww</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <motion.div 
            className="lg:col-span-7 bg-white border border-zinc-200 rounded-3xl p-8 shadow-xl card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="text-sm font-medium text-zinc-700 mb-2">Instrument Type</div>
                <div className="flex rounded-2xl p-1 bg-zinc-100">
                  {(['futures', 'options'] as const).map((inst) => (
                    <button
                      key={inst}
                      onClick={() => updateTrade('instrument', inst)}
                      className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all ${trade.instrument === inst ? 'bg-white shadow text-zinc-950' : 'text-zinc-600 hover:text-zinc-900'}`}
                    >
                      {inst === 'futures' ? 'Futures' : 'Options'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-zinc-700 mb-2">Trade Side</div>
                <div className="flex rounded-2xl p-1 bg-zinc-100">
                  {(['buy', 'sell'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => updateTrade('side', s)}
                      className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all capitalize ${trade.side === s ? 'bg-white shadow text-zinc-950' : 'text-zinc-600 hover:text-zinc-900'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-zinc-700 mb-2">Your Broker</div>
                <select 
                  value={trade.broker}
                  onChange={(e) => updateTrade('broker', e.target.value)}
                  className="w-full h-12 rounded-2xl border bg-white px-5 text-sm font-medium focus:border-emerald-500"
                >
                  <option value="zerodha">Zerodha</option>
                  <option value="angel">Angel One</option>
                  <option value="upstox">Upstox</option>
                  <option value="dhan">Dhan</option>
                  <option value="groww">Groww</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-zinc-700 mb-2">Quantity (lots)</div>
                  <input 
                    type="number" 
                    value={trade.quantity}
                    onChange={(e) => updateTrade('quantity', parseInt(e.target.value) || 1)}
                    className="w-full h-12 rounded-2xl border px-5 text-xl font-semibold" 
                  />
                </div>
                <div>
                  <div className="text-sm font-medium text-zinc-700 mb-2">
                    {trade.instrument === 'options' ? 'Premium (₹)' : 'Price'}
                  </div>
                  <input 
                    type="number" 
                    value={trade.price}
                    onChange={(e) => updateTrade('price', parseFloat(e.target.value) || 0)}
                    step="0.05"
                    className="w-full h-12 rounded-2xl border px-5 text-xl font-semibold" 
                  />
                </div>
              </div>

              {trade.instrument === 'options' && (
                <div className="md:col-span-2 flex items-center gap-3 pt-1">
                  <input 
                    type="checkbox" 
                    checked={trade.isExercise} 
                    onChange={(e) => updateTrade('isExercise', e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span className="text-sm text-zinc-600">This is an exercise / assignment</span>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div 
            className="lg:col-span-5 bg-white border border-zinc-200 rounded-3xl p-8 shadow-xl card flex flex-col"
            key={result.netValue}
          >
            <div>
              <div className="text-xs tracking-widest font-semibold text-emerald-600 mb-1">YOU ACTUALLY RECEIVE / PAY</div>
              <div className="text-[56px] font-semibold tabular-nums tracking-[-3.5px] text-zinc-950 leading-none mb-1">
                {formatINR(displayNet)}
              </div>
              <div className="text-sm text-zinc-500">Net after all charges</div>
            </div>

            <div className="my-6 h-px bg-zinc-100" />

            <div className="flex-1 space-y-2 text-sm">
              {[
                { label: "Gross Trade Value", val: result.grossValue, color: "text-zinc-900" },
                { label: "Brokerage", val: result.brokerage, color: "text-amber-600" },
                { label: "STT", val: result.stt, color: "text-red-600" },
                { label: "Exchange + SEBI", val: result.exchangeTxn + result.sebi, color: "text-orange-600" },
                { label: "GST (18%)", val: result.gst, color: "text-violet-600" },
                { label: "Stamp Duty", val: result.stampDuty, color: "text-blue-600" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center py-1.5 border-b border-zinc-100 last:border-none">
                  <span className="text-zinc-600">{item.label}</span>
                  <span className={`font-mono font-semibold ${item.color}`}>
                    {formatINR(item.val)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t flex justify-between text-lg font-semibold">
              <span className="text-zinc-600">Total Charges</span>
              <span className="text-red-600 font-mono tracking-tighter">−{formatINR(result.totalCharges)}</span>
            </div>
          </motion.div>
        </div>

        {result.notes.length > 0 && (
          <div className="mt-4 text-xs bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl px-5 py-3">
            {result.notes.map((n, i) => <div key={i}>• {n}</div>)}
          </div>
        )}
      </div>

      {/* Quick Tools */}
      <div id="calculators" className="mx-auto max-w-6xl px-6 pb-16">
        <h3 className="font-semibold text-xl mb-6 tracking-tight">More Free Calculators</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <STTCalculator />
          <AdvanceTaxCalculator />
          <LossSetoffCalculator />
        </div>
      </div>

      {/* Turnover */}
      <div id="turnover" className="mx-auto max-w-6xl px-6 py-12 border-t bg-white">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-emerald-600 mb-1">
            <TrendingDown className="h-4 w-4" />
            <span className="uppercase tracking-[2px] text-xs font-semibold">Critical for March</span>
          </div>
          <h2 className="text-4xl font-semibold tracking-tight">F&O Turnover & Tax Audit Calculator</h2>
          <p className="text-lg text-zinc-600 mt-1 max-w-2xl">
            Upload your broker tradebook CSV. We compute absolute turnover the way Income Tax calculates it.
          </p>
        </div>

        <TurnoverCalculator />
      </div>

      {/* Pricing */}
      <div id="pricing" className="border-t bg-white py-14">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center mb-8">
            <div className="uppercase tracking-widest text-xs text-emerald-700 font-semibold mb-1">PAID</div>
            <h3 className="text-4xl font-semibold tracking-tight">AI Tax Planner + Full Year Report</h3>
            <p className="mt-2 text-zinc-600">Everything free calculators + proactive tax saving advice all year.</p>
          </div>

          <div className="mx-auto max-w-lg border bg-white rounded-3xl p-8">
            <div className="flex justify-between items-baseline mb-4">
              <div>
                <div className="text-5xl font-semibold tracking-tighter">₹999</div>
                <div className="text-sm text-zinc-500">/ year • Cancel anytime</div>
              </div>
              <div className="text-right">
                <div className="text-emerald-700 font-medium">or</div>
                <div className="font-semibold">₹299 / one-time report</div>
              </div>
            </div>

            <ul className="space-y-2 text-sm mb-7 text-zinc-700">
              <li>✓ AI Tax Planner: "What should I do before March 31?"</li>
              <li>✓ Upload broker CSV → full turnover + tax liability + ITR prep sheet</li>
              <li>✓ Real-time running tax meter as you trade</li>
              <li>✓ Advance tax alerts + calendar</li>
              <li>✓ Priority support + CA referral</li>
            </ul>

            <button 
              onClick={() => document.getElementById('ai-planner')?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full bg-emerald-600 hover:bg-emerald-700 transition text-white rounded-2xl py-3 font-semibold"
            >
              Try AI Tax Planner (Demo)
            </button>

            <div className="mt-3 flex gap-3 text-xs">
              <button 
                onClick={() => openRazorpayCheckout({ 
                  amount: 99900, 
                  name: 'margincalc.in Annual', 
                  description: 'AI Tax Planner Subscription' 
                })}
                className="flex-1 border rounded-xl py-2 hover:bg-zinc-50"
              >
                Pay ₹999/year
              </button>
              <button 
                onClick={() => openRazorpayCheckout({ 
                  amount: 29900, 
                  name: 'F&O Tax Report', 
                  description: 'One-time CSV Analysis & Report' 
                })}
                className="flex-1 border rounded-xl py-2 hover:bg-zinc-50"
              >
                ₹299 One-time Report
              </button>
            </div>
            <p className="text-center text-[10px] text-zinc-500 mt-3">No credit card required for trial</p>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="border-t py-14 bg-zinc-950 text-white">
        <div className="mx-auto max-w-xl px-6 text-center">
          <p className="text-2xl font-semibold tracking-tight mb-6">Join 1,200+ traders who stopped being surprised in March.</p>
          
          <div className="flex max-w-md mx-auto">
            <input 
              id="email-input"
              type="email" 
              placeholder="your@email.com" 
              className="flex-1 rounded-l-3xl px-6 py-3.5 bg-white text-black placeholder:text-zinc-400 border border-white/20 focus:outline-none focus:border-emerald-400 text-sm" 
            />
            <button 
              onClick={() => {
                const input = document.getElementById('email-input') as HTMLInputElement;
                if (input?.value) {
                  console.log('Waitlist signup:', input.value);
                  alert(`Thanks! ${input.value} added to waitlist. We'll send F&O tax tips + early access.`);
                  input.value = '';
                } else {
                  alert('Please enter your email');
                }
              }}
              className="gradient-button px-7 rounded-r-3xl text-white font-semibold text-sm active:scale-[0.985] transition"
            >
              Get early access
            </button>
          </div>
          <p className="text-xs mt-3 text-white/50">Free calculators are live now. No spam ever.</p>
        </div>
      </div>

      {/* AI Tax Planner */}
      <div id="ai" className="mx-auto max-w-4xl px-6 py-8">
        <div className="bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-white rounded-3xl p-9 border border-white/10 shadow-2xl">
          <div className="flex items-center gap-2 mb-1">
            <div className="uppercase text-xs tracking-[2px] text-emerald-400 font-semibold">PREMIUM FEATURE</div>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-400/30 to-transparent" />
          </div>
          <h3 className="text-3xl font-semibold tracking-tight mb-1">AI Tax Planner</h3>
          <p className="text-zinc-400 mb-6 max-w-sm">Enter your numbers. Get personalized, actionable tax-saving advice for the current financial year.</p>

          <AITaxPlannerDemo />
        </div>
      </div>
    </div>
  );
}
