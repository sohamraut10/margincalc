import Link from 'next/link';

export default function CalculatorsIndex() {
  return (
    <div className="min-h-screen bg-zinc-50 p-8 max-w-4xl mx-auto">
      <h1 className="text-4xl font-semibold tracking-tight mb-2">All Calculators</h1>
      <p className="text-zinc-600 mb-8">Free tools built for Indian F&O traders.</p>

      <div className="grid gap-4">
        {[
          { href: '/', label: 'Full Charges & Net P&L', desc: 'Most popular — calculate every charge on a trade' },
          { href: '/#turnover', label: 'F&O Turnover & Audit Checker', desc: 'CSV upload — see if you cross ₹1Cr audit threshold' },
          { href: '/#calculators', label: 'STT, Advance Tax & Loss Set-off', desc: 'Quick single-purpose calculators' },
        ].map((item, i) => (
          <Link key={i} href={item.href} className="block bg-white border rounded-3xl p-6 hover:shadow">
            <div className="font-semibold">{item.label}</div>
            <div className="text-sm text-zinc-600">{item.desc}</div>
          </Link>
        ))}
      </div>

      <div className="mt-12 text-sm">
        <Link href="/" className="text-emerald-700 hover:underline">← Back to homepage</Link>
      </div>
    </div>
  );
}
