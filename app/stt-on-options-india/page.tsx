import Link from 'next/link';

export const metadata = {
  title: "STT on Options India 2026 — Exact Rate & Calculator",
  description: "What is STT on options buy vs sell vs exercise in India? Accurate calculator for 2026 rates.",
};

export default function STTPage() {
  return (
    <div className="max-w-3xl mx-auto p-8 prose">
      <h1>STT on Options in India</h1>
      
      <p>
        Securities Transaction Tax (STT) is one of the biggest hidden costs in options trading.
      </p>

      <h2>Current STT Rates (2026)</h2>
      <ul>
        <li><strong>Options Sell side:</strong> 0.0625% of the premium</li>
        <li><strong>Exercise / Assignment:</strong> STT applies as if it is a sell</li>
        <li><strong>Buy side:</strong> Usually 0% (except in some cases)</li>
      </ul>

      <div className="not-prose my-8 p-6 bg-white border rounded-2xl">
        <Link href="/#main-calc" className="text-emerald-600 font-medium">
          → Calculate exact STT with our free tool
        </Link>
      </div>

      <h2>Why most traders get it wrong</h2>
      <p>Broker P&amp;L shows gross. STT is deducted separately. Many CAs also miscalculate exercise STT.</p>

      <p>Use the calculator on the homepage for accurate per-trade breakdown.</p>
    </div>
  );
}
